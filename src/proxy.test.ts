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
});
