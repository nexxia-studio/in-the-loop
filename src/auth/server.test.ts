// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

const createNeonAuth = vi.hoisted(() => vi.fn(() => ({})));
vi.mock("@neon/auth/next/server", () => ({ createNeonAuth }));

describe("instance d'authentification", () => {
  it("ne garde la session en cache que 60 secondes", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");

    await import("./server");

    expect(createNeonAuth).toHaveBeenCalledWith(
      expect.objectContaining({
        cookies: { secret: "s".repeat(32), sessionDataTtl: 60 },
      }),
    );
  });
});
