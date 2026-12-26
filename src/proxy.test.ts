// @vitest-environment node
import { NextRequest, NextResponse } from "next/server";
import { describe, expect, it, vi } from "vitest";

import proxy from "./proxy";

const middleware = vi.hoisted(() => vi.fn());
vi.mock("@/auth/server", () => ({
  auth: { middleware: () => middleware },
}));

const request = () =>
  new NextRequest("https://app.exemple.test/", {
    headers: {
      cookie:
        "autre=1; __Secure-neon-auth.session_token=jeton; __Secure-neon-auth.local.session_data=perime",
    },
  });

describe("proxy", () => {
  it("donne au rendu le cache de session qu'il vient de renouveler", async () => {
    // Sans cela le SDK rappelle Neon pendant le rendu et tente d'écrire un cookie : erreur.
    const allowed = NextResponse.next();
    allowed.headers.append(
      "Set-Cookie",
      "__Secure-neon-auth.local.session_data=frais; Path=/; HttpOnly; Secure",
    );
    middleware.mockResolvedValue(allowed);

    const response = await proxy(request());

    expect(response.headers.get("x-middleware-request-cookie")).toBe(
      "autre=1; __Secure-neon-auth.session_token=jeton; __Secure-neon-auth.local.session_data=frais",
    );
    expect(response.headers.getSetCookie()).toEqual([
      "__Secure-neon-auth.local.session_data=frais; Path=/; HttpOnly; Secure",
    ]);
  });

  it.each([
    ["sans cookie à renouveler", NextResponse.next()],
    [
      "pour une redirection",
      NextResponse.redirect("https://app.exemple.test/auth/sign-in"),
    ],
  ])("rend la réponse telle quelle %s", async (_, answer) => {
    middleware.mockResolvedValue(answer);

    const response = await proxy(request());

    expect(response).toBe(answer);
  });

  const toSignIn = () =>
    NextResponse.redirect("https://app.exemple.test/auth/sign-in");
  const post = (headers: Record<string, string>, path = "/") =>
    new NextRequest(`https://app.exemple.test${path}`, {
      method: "POST",
      headers,
    });

  it("laisse passer une action serveur sans session vérifiable, pour que la déconnexion s'exécute", async () => {
    // La redirigée, elle ne s'exécuterait pas : les cookies resteraient dans le navigateur.
    // Seul le POST sur « / », où la déconnexion est enregistrée, passe. Aucun accès de plus : ce que
    // Next exécute depuis là s'exécute déjà depuis la connexion (ADR-008).
    middleware.mockResolvedValue(toSignIn());

    const response = await proxy(post({ "next-action": "a1b2" }));

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it("renvoie à la connexion un POST qui n'est pas une action serveur", async () => {
    const answer = toSignIn();
    middleware.mockResolvedValue(answer);

    const response = await proxy(post({}));

    expect(response).toBe(answer);
  });

  it.each([
    ["vers un autre écran", "/skills", toSignIn()],
    [
      "vers une autre destination",
      "/",
      NextResponse.redirect("https://app.exemple.test/"),
    ],
  ])(
    "garde la redirection d'une action serveur %s",
    async (_, path, answer) => {
      middleware.mockResolvedValue(answer);

      const response = await proxy(post({ "next-action": "a1b2" }, path));

      expect(response).toBe(answer);
    },
  );
});
