// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { signIn } from "./actions";

// Neon et les cookies de la requête : les seules frontières remplacées.
const upstream = vi.hoisted(() => vi.fn());
const clearSessionCookies = vi.hoisted(() => vi.fn());
// La sonde de disponibilité passe par `fetch`, pas par le SDK.
const probe = vi.fn();
vi.mock("@/auth/server", () => ({ auth: { signIn: { email: upstream } } }));
vi.mock("@/auth/session-cookies", () => ({ clearSessionCookies }));
const wait = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("node:timers/promises", () => ({ setTimeout: wait }));

const refused =
  "Adresse ou mot de passe incorrect. Réessaie, ou choisis un nouveau mot de passe.";
const tooMany = "Trop d'essais. Attends quelques minutes avant de réessayer.";
const unreachable =
  "Le service de connexion est indisponible. Réessaie dans quelques minutes.";

const form = (email: string, password: string, extra = {}) => {
  const data = new FormData();
  for (const [name, value] of Object.entries({ email, password, ...extra })) {
    data.set(name, value as string);
  }
  return data;
};
const accepted = (emailVerified: boolean) => ({
  data: { user: { emailVerified } },
  error: null,
});
const rejected = (status: number) => ({ data: null, error: { status } });

describe("signIn", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
    upstream.mockReset();
    clearSessionCookies.mockReset();
    wait.mockClear();
    probe.mockReset().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", probe);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("répond pareil à un mot de passe refusé et à une adresse non admise, saisie gardée", async () => {
    upstream.mockResolvedValue(rejected(401));

    const wrongPassword = await signIn({}, form("antoine@exemple.test", "x"));
    const wrongEmail = await signIn({}, form("intrus@exemple.test", "x"));

    expect(wrongPassword).toEqual({
      email: "antoine@exemple.test",
      message: refused,
    });
    expect(wrongEmail).toEqual({
      email: "intrus@exemple.test",
      message: refused,
    });
  });

  it("n'interroge pas Neon pour une adresse non admise", async () => {
    await signIn({}, form("intrus@exemple.test", "x"));

    expect(upstream).not.toHaveBeenCalled();
  });

  it("redirige vers / sans lire d'adresse de retour", async () => {
    upstream.mockResolvedValue(accepted(true));

    const result = signIn(
      {},
      form(" Antoine@Exemple.test ", " secret ", {
        callbackURL: "https://ailleurs.test",
      }),
    );

    await expect(result).rejects.toMatchObject({
      digest: expect.stringContaining(";/;"),
    });
    expect(upstream).toHaveBeenCalledWith({
      email: "antoine@exemple.test",
      password: " secret ",
    });
  });

  it("refuse une adresse non vérifiée et retire la session posée", async () => {
    upstream.mockResolvedValue(accepted(false));

    const result = await signIn({}, form("antoine@exemple.test", "x"));

    expect(result.message).toBe(refused);
    expect(clearSessionCookies).toHaveBeenCalled();
  });

  it.each([
    ["trop d'essais", rejected(429), tooMany],
    ["service en panne", rejected(502), unreachable],
  ])("dit %s", async (_, answer, message) => {
    upstream.mockResolvedValue(answer);

    const result = await signIn({}, form("antoine@exemple.test", "x"));

    expect(result.message).toBe(message);
  });

  it("dit que le service ne répond pas quand l'appel échoue", async () => {
    upstream.mockRejectedValue(new Error("détail à ne pas montrer"));

    const result = await signIn({}, form("antoine@exemple.test", "x"));

    expect(result.message).toBe(unreachable);
  });

  it("refuse un mot de passe de plus de 128 caractères sans interroger Neon", async () => {
    const result = await signIn(
      {},
      form("antoine@exemple.test", "a".repeat(129)),
    );

    expect(result.message).toBe(refused);
    expect(upstream).not.toHaveBeenCalled();
  });

  it.each(["", "pas-une-adresse"])(
    "demande l'adresse sous le champ (%s)",
    async (email) => {
      const result = await signIn({}, form(email, ""));

      expect(result.errors).toEqual({
        email: "Écris ton adresse e-mail.",
        password: "Écris ton mot de passe.",
      });
      expect(upstream).not.toHaveBeenCalled();
    },
  );

  const outages = [
    [
      "répond 503",
      () => probe.mockResolvedValue(new Response("", { status: 503 })),
    ],
    ["est injoignable", () => probe.mockRejectedValue(new TypeError())],
  ] as const;

  it.each(outages)(
    "dit la même chose à toute adresse quand le service %s",
    async (_, fail) => {
      fail();

      for (const [email, password] of [
        ["antoine@exemple.test", "x"],
        ["intrus@exemple.test", "x"],
        ["antoine@exemple.test", "a".repeat(129)],
      ]) {
        const result = await signIn({}, form(email, password));

        expect(result).toEqual({ email, message: unreachable });
      }
      expect(upstream).not.toHaveBeenCalled();
      for (const [url] of probe.mock.calls)
        expect(url).toBe("https://auth.exemple.test/.well-known/jwks.json");
    },
  );

  it("ne lance le plancher de durée qu'après la sonde", async () => {
    let answer: (response: Response) => void = () => {};
    probe.mockReturnValue(new Promise<Response>((done) => (answer = done)));

    const result = signIn({}, form("intrus@exemple.test", "x"));
    await new Promise((done) => setImmediate(done));

    expect(wait).not.toHaveBeenCalled();
    answer(new Response("{}"));
    await result;
    expect(wait).toHaveBeenCalledWith(800);
  });
});
