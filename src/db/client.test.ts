// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";

describe("client de la base", () => {
  let db: (typeof import("./client"))["db"];

  beforeAll(async () => {
    // Adresse factice : le pool n'ouvre aucune connexion tant qu'aucune requête ne part.
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
    ({ db } = await import("./client"));
  });

  it("se charge sans base", () => {
    const connections = db.$client.totalCount;

    expect(connections).toBe(0);
  });

  it("survit à la coupure d'une connexion inactive en ne journalisant que le message", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("connexion coupée"), {
      client: { password: "valeur-secrete" },
    });

    db.$client.emit("error", error);

    expect(log.mock.calls).toEqual([
      ["Connexion inactive à la base perdue : connexion coupée"],
    ]);
    log.mockRestore();
  });
});
