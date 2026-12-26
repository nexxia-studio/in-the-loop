// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { register } from "./instrumentation";

describe("démarrage de l'app", () => {
  it("arrête le processus en nommant la variable absente", async () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", undefined);
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
    // Sans arrêt réel : il emporterait le processus des tests.
    const exit = vi
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    await register();

    expect(log.mock.calls).toEqual([
      [
        "Variable d'environnement absente ou mal formée : NEON_AUTH_COOKIE_SECRET",
      ],
    ]);
    expect(exit).toHaveBeenCalledWith(1);
  });
});
