// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { clearSessionCookies } from "./session-cookies";

const set = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({ cookies: async () => ({ set }) }));

describe("clearSessionCookies", () => {
  it("expire les deux cookies de session avec secure, sans quoi le navigateur les garde", async () => {
    await clearSessionCookies();

    const expired = {
      maxAge: 0,
      path: "/",
      secure: true,
      httpOnly: true,
      sameSite: "lax",
    };
    expect(set.mock.calls).toEqual([
      ["__Secure-neon-auth.session_token", "", expired],
      ["__Secure-neon-auth.local.session_data", "", expired],
    ]);
  });
});
