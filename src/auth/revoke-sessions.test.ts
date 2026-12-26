// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { revokeAllSessions } from "./revoke-sessions";

// Le réseau et les en-têtes de la requête : le SDK, lui, est le vrai.
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ origin: "https://app.exemple.test" }),
}));

const credentials = { email: "antoine@exemple.test", password: "assez-long" };
const calls: { url: string; cookie: string }[] = [];

function upstream(signInStatus: number) {
  vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
    const url = String(input);
    const cookie = new Headers(init?.headers).get("cookie") ?? "";
    calls.push({ url, cookie });

    if (url.endsWith("/sign-in/email")) {
      return Response.json(
        {},
        {
          status: signInStatus,
          headers: {
            "Set-Cookie":
              "__Secure-neon-auth.session_token=nouveau.signature; Path=/; HttpOnly; Secure",
          },
        },
      );
    }
    return Response.json({ status: true, session: null, user: null });
  });
}

describe("revokeAllSessions", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("ferme toutes les sessions avec celle qu'il vient d'ouvrir", async () => {
    upstream(200);

    const revoked = await revokeAllSessions(credentials);

    expect(revoked).toBe(true);
    const revocation = calls.find((call) =>
      call.url.endsWith("/revoke-sessions"),
    );
    expect(revocation?.cookie).toContain(
      "__Secure-neon-auth.session_token=nouveau.signature",
    );
  });

  it("le dit quand la connexion est refusée", async () => {
    upstream(401);

    const revoked = await revokeAllSessions(credentials);

    expect(revoked).toBe(false);
    expect(calls.some((call) => call.url.endsWith("/revoke-sessions"))).toBe(
      false,
    );
  });
});
