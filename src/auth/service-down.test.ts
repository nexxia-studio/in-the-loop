// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { isAuthServiceDown } from "./service-down";

// Les cookies de la requête et le réseau : les seules frontières remplacées.
const cookie = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({ cookies: async () => ({ get: cookie }) }));

const upstream = vi.fn();
const answer = (status: number) => new Response("{}", { status });

describe("isAuthServiceDown", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
    vi.stubGlobal("fetch", upstream);
    upstream.mockReset();
    cookie.mockReset().mockReturnValue({ value: "jeton.signe=" });
  });

  it("n'appelle pas Neon pour un visiteur sans cookie de session", async () => {
    cookie.mockReturnValue(undefined);

    expect(await isAuthServiceDown()).toBe(false);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("ne fait que lire la session, avec son cookie et un délai limité", async () => {
    upstream.mockResolvedValue(answer(200));

    await isAuthServiceDown();

    expect(cookie).toHaveBeenCalledWith("__Secure-neon-auth.session_token");
    expect(upstream.mock.calls).toEqual([
      [
        "https://auth.exemple.test/get-session",
        {
          headers: {
            Cookie: "__Secure-neon-auth.session_token=jeton.signe%3D",
          },
          cache: "no-store",
          signal: expect.any(AbortSignal),
        },
      ],
    ]);
  });

  it.each([500, 502, 503])("voit une panne sur une réponse %s", async (s) => {
    upstream.mockResolvedValue(answer(s));

    expect(await isAuthServiceDown()).toBe(true);
  });

  it("voit une panne quand le réseau échoue", async () => {
    upstream.mockRejectedValue(new TypeError("fetch failed"));

    expect(await isAuthServiceDown()).toBe(true);
  });

  it.each([200, 401, 429])("n'en voit pas sur une réponse %s", async (s) => {
    upstream.mockResolvedValue(answer(s));

    expect(await isAuthServiceDown()).toBe(false);
  });
});
