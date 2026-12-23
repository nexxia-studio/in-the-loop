// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { findOrCreateAccount } from "./accounts";

// Une panne sans code Postgres (coupure, délai) ne se provoque pas sur la base de test.
vi.mock("./client", () => ({
  db: {
    select: () => {
      throw new Error("secret@exemple.test");
    },
  },
}));

describe("compte illisible", () => {
  it("dit le code inconnu sans reprendre l'erreur d'origine", async () => {
    const user = { authUserId: "user-1", email: "secret@exemple.test" };

    const access = findOrCreateAccount(user);

    await expect(access).rejects.toThrow(
      /^Compte illisible dans la base \(code inconnu\)\.$/,
    );
    await expect(access).rejects.not.toHaveProperty("cause");
  });
});
