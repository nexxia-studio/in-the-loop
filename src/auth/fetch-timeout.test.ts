// @vitest-environment node
import { once } from "node:events";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { NextRequest } from "next/server";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

// Neon accepte la connexion et ne répond pas. Le SDK, le réseau et l'abandon sont les vrais :
// seuls l'adresse (un serveur local), la requête Next et la base sont remplacés.
const request = vi.hoisted(() => ({ cookie: "", set: vi.fn() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      request.cookie.includes(`${name}=`) ? { value: "jeton" } : undefined,
    set: request.set,
  }),
  headers: async () =>
    new Headers({
      cookie: request.cookie,
      origin: "https://app.exemple.test",
    }),
}));
vi.mock("@/db/accounts", () => ({ findOrCreateAccount: vi.fn() }));

const unavailable =
  "Le service de connexion est indisponible. Réessaie dans quelques minutes.";
const session = "__Secure-neon-auth.session_token=jeton";
const email = "antoine@exemple.test";

// Les chemins auxquels le faux Neon répond ; tous les autres restent sans réponse.
let answered: string[] = [];
let held: { path: string; response: ServerResponse }[] = [];
const delays: number[] = [];
const unhandled = vi.fn();

const neon = createServer((incoming, response) => {
  const path = incoming.url!.slice(1).split("?")[0];
  if (answered.includes(path)) {
    response.setHeader("Content-Type", "application/json");
    response.end("{}");
  } else {
    held.push({ path, response });
  }
});

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};
const toSignIn = { digest: expect.stringContaining(";/auth/sign-in;") };
const heldPaths = () => held.map(({ path }) => path);

describe("Neon Auth ne répond pas", { timeout: 3000 }, () => {
  beforeAll(async () => {
    neon.listen(0, "127.0.0.1");
    await once(neon, "listening");
    const { port } = neon.address() as AddressInfo;
    const real = globalThis.fetch;
    vi.stubGlobal("fetch", (input: string, init?: RequestInit) =>
      real(
        String(input).replace(
          "https://auth.exemple.test",
          `http://127.0.0.1:${port}`,
        ),
        init,
      ),
    );
    // Le délai demandé est noté, puis raccourci : le test ne dure pas des secondes.
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
      delays.push(ms);
      return timeout(100);
    });
    process.on("unhandledRejection", unhandled);
  });

  afterAll(() => {
    process.off("unhandledRejection", unhandled);
    neon.closeAllConnections();
    neon.close();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", email);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    request.cookie = "";
    request.set.mockClear();
    answered = [".well-known/jwks.json"];
    held = [];
    delays.length = 0;
  });

  it("le proxy renvoie à la connexion, qui l'annonce", async () => {
    request.cookie = session;
    const { default: proxy } = await import("@/proxy");
    const { isSessionUnverifiable } = await import("./service-down");

    const response = await proxy(
      new NextRequest("https://app.exemple.test/", {
        headers: { cookie: session },
      }),
    );

    expect(response.status).toBe(307);
    expect(new URL(response.headers.get("location")!).pathname).toBe(
      "/auth/sign-in",
    );
    expect(response.headers.getSetCookie()).toEqual([]);
    expect(await isSessionUnverifiable()).toBe(true);
    expect(heldPaths()).toContain("get-session");
  });

  it("requireAccount ferme l'accès", async () => {
    request.cookie = session;
    const { requireAccount } = await import("./require-account");

    await expect(requireAccount()).rejects.toMatchObject(toSignIn);
    expect(heldPaths()).toContain("get-session");
  });

  it.each([
    ["la sonde", [], ".well-known/jwks.json"],
    ["la connexion", [".well-known/jwks.json"], "sign-in/email"],
  ])(
    "la connexion l'annonce quand %s reste sans réponse",
    async (_, ok, path) => {
      answered = ok;
      const { signIn } = await import("@/app/auth/sign-in/actions");

      const state = await signIn({}, form({ email, password: "assez-long" }));

      expect(state).toEqual({ email, message: unavailable });
      expect(heldPaths()).toEqual([path]);
    },
  );

  it("la demande de code l'annonce", async () => {
    const { resetPassword } = await import("@/app/auth/reset-password/actions");

    const state = await resetPassword({ step: "email" }, form({ email }));

    expect(state).toEqual({ step: "email", email, message: unavailable });
    expect(heldPaths()).toEqual(["email-otp/send-verification-otp"]);
  });

  it("le changement de mot de passe l'annonce", async () => {
    const { resetPassword } = await import("@/app/auth/reset-password/actions");

    const state = await resetPassword(
      { step: "code" },
      form({
        intent: "change",
        email,
        code: "123456",
        password: "assez-long",
      }),
    );

    expect(state).toEqual({ step: "code", email, message: unavailable });
    // Puis un seul essai avec le nouveau mot de passe, au cas où Neon l'aurait appliqué.
    expect(heldPaths()).toEqual(["email-otp/reset-password", "sign-in/email"]);
  });

  it.each([
    ["la connexion", [], "sign-in/email"],
    ["la fermeture", ["sign-in/email"], "revoke-sessions"],
  ])(
    "la fermeture des sessions échoue quand %s reste sans réponse",
    async (_, ok, path) => {
      answered = ok;
      const { revokeAllSessions } = await import("./revoke-sessions");

      const revoked = await revokeAllSessions({
        email,
        password: "assez-long",
      });

      expect(revoked).toBe(false);
      expect(heldPaths()).toEqual([path]);
    },
  );

  it("la déconnexion retire quand même les cookies du navigateur", async () => {
    request.cookie = session;
    const { signOut } = await import("./actions");

    await expect(signOut()).rejects.toMatchObject(toSignIn);

    expect(heldPaths()).toEqual(["sign-out", "sign-out"]);
    expect(
      request.set.mock.calls.map(([name, value]) => [name, value]),
    ).toEqual([
      ["__Secure-neon-auth.session_token", ""],
      ["__Secure-neon-auth.local.session_data", ""],
    ]);
  });

  it("une réponse arrivée après le délai ne pose aucun cookie", async () => {
    const { auth } = await import("./server");

    const { error } = await auth.signIn.email({
      email,
      password: "assez-long",
    });
    const [{ response }] = held;
    response.setHeader("Set-Cookie", `${session}; Path=/; Secure`);
    response.end("{}");
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(error?.status).toBe(502);
    expect(request.set).not.toHaveBeenCalled();
    expect(unhandled).not.toHaveBeenCalled();
  });

  it("n'emploie que le délai réglé, hors les 3 secondes propres au SDK", async () => {
    const { AUTH_TIMEOUT_MS } = await import("./fetch-timeout");
    const { auth } = await import("./server");
    delays.length = 0;

    await auth.signOut();

    expect(delays).toEqual([AUTH_TIMEOUT_MS]);
    // Une fonction Vercel s'arrête à 300 secondes.
    expect(AUTH_TIMEOUT_MS).toBeLessThanOrEqual(10_000);
  });
});
