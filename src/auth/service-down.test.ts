// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { isAuthServiceDown, isSessionUnverifiable } from "./service-down";

// Les cookies de la requête et le réseau : les seules frontières remplacées.
const cookie = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({ cookies: async () => ({ get: cookie }) }));

const upstream = vi.fn();
let log: ReturnType<typeof vi.spyOn>;
const answer = (status: number) => new Response("{}", { status });

describe("isSessionUnverifiable", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
    vi.stubGlobal("fetch", upstream);
    upstream.mockReset();
    cookie.mockReset().mockReturnValue({ value: "jeton.signe=" });
    log = vi.spyOn(console, "error").mockImplementation(() => {});
    log.mockClear();
  });

  it("n'appelle pas Neon pour un visiteur sans cookie de session", async () => {
    cookie.mockReturnValue(undefined);

    expect(await isSessionUnverifiable()).toBe(false);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("ne fait que lire la session, avec son cookie et un délai limité", async () => {
    upstream.mockResolvedValue(answer(200));

    await isSessionUnverifiable();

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

    expect(await isSessionUnverifiable()).toBe(true);
    expect(log.mock.calls).toEqual([
      [`Service de connexion en erreur sur get-session : ${s}.`],
    ]);
  });

  it("voit une panne quand le réseau échoue", async () => {
    upstream.mockRejectedValue(new TypeError("détail à ne pas écrire"));

    expect(await isSessionUnverifiable()).toBe(true);
    expect(log.mock.calls).toEqual([
      ["Service de connexion injoignable sur get-session."],
    ]);
  });

  it.each([200, 401, 429])("n'en voit pas sur une réponse %s", async (s) => {
    upstream.mockResolvedValue(answer(s));

    expect(await isSessionUnverifiable()).toBe(false);
  });
});

describe("isAuthServiceDown", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
    vi.stubGlobal("fetch", upstream);
    upstream.mockReset().mockResolvedValue(answer(200));
    cookie.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("lit les clés publiques, sans cookie et avec un délai limité", async () => {
    expect(await isAuthServiceDown()).toBe(false);

    expect(cookie).not.toHaveBeenCalled();
    expect(upstream.mock.calls).toEqual([
      [
        "https://auth.exemple.test/.well-known/jwks.json",
        { cache: "no-store", signal: expect.any(AbortSignal) },
      ],
    ]);
  });

  it.each([
    ["une réponse 503", () => upstream.mockResolvedValue(answer(503))],
    ["une erreur réseau", () => upstream.mockRejectedValue(new TypeError())],
    [
      "un délai dépassé",
      () => upstream.mockRejectedValue(new DOMException("", "TimeoutError")),
    ],
  ])("voit une panne sur %s", async (_, fail) => {
    fail();

    expect(await isAuthServiceDown()).toBe(true);
  });
});
