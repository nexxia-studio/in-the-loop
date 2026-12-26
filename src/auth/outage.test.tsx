// @vitest-environment node
import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Toute la chaîne d'une panne : le vrai proxy, le vrai SDK et la vraie page de connexion.
// Seuls le réseau et les cookies lus au rendu sont remplacés.
const incoming = vi.hoisted(() => ({ cookie: "" }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const pair = incoming.cookie
        .split("; ")
        .find((entry) => entry.startsWith(`${name}=`));
      return pair && { value: pair.slice(name.length + 1) };
    },
  }),
  headers: async () => new Headers({ cookie: incoming.cookie }),
}));

const upstream = vi.fn();
const unavailable =
  "Le service de connexion est indisponible. Réessaie dans quelques minutes.";
// Le cache de session a expiré : seul Neon peut encore dire qui est là.
const expired =
  "__Secure-neon-auth.session_token=jeton; __Secure-neon-auth.local.session_data=perime";

async function visit(cookie: string) {
  incoming.cookie = cookie;
  const { default: proxy } = await import("@/proxy");
  const { default: SignInPage } = await import("@/app/auth/sign-in/page");
  const first = await proxy(
    new NextRequest("https://app.exemple.test/", { headers: { cookie } }),
  );
  const location = new URL(first.headers.get("location")!);
  const signInRequest = await proxy(
    new NextRequest(location, { headers: { cookie } }),
  );
  const html = renderToStaticMarkup(
    await SignInPage({ searchParams: Promise.resolve({}) }),
  );
  return { first, location, signInRequest, html };
}

describe("panne du service de connexion", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
    vi.stubGlobal("fetch", upstream);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    upstream.mockReset();
  });

  it.each([
    ["une réponse 500", async () => new Response("{}", { status: 500 })],
    ["une réponse 502", async () => new Response("{}", { status: 502 })],
    ["une réponse 503", async () => new Response("{}", { status: 503 })],
    [
      "une erreur réseau",
      async () => {
        throw new TypeError("fetch failed");
      },
    ],
  ])(
    "ferme l'accès et l'annonce sur la connexion après %s",
    async (_, fail) => {
      upstream.mockImplementation(fail);

      const { first, location, signInRequest, html } = await visit(expired);

      expect(first.status).toBe(307);
      expect(location.pathname).toBe("/auth/sign-in");
      // La connexion s'affiche : pas de seconde redirection.
      expect(signInRequest.headers.get("location")).toBeNull();
      expect(html).toContain(unavailable);
      expect(html).not.toContain("Adresse ou mot de passe incorrect");
      // Aucun essai de connexion n'est consommé.
      for (const [url] of upstream.mock.calls) {
        expect(new URL(url).pathname).toBe("/get-session");
      }
    },
  );

  it("n'interroge pas Neon pour un visiteur sans cookie de session", async () => {
    const { html } = await visit("");

    expect(upstream).not.toHaveBeenCalled();
    expect(html).not.toContain(unavailable);
  });

  it("n'annonce rien quand Neon répond que la session n'existe plus", async () => {
    upstream.mockImplementation(async () => new Response("null"));

    const { html } = await visit(expired);

    expect(html).not.toContain(unavailable);
  });
});
