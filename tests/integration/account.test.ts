// @vitest-environment node
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { db } from "../../src/db/client";
import { account } from "../../src/db/schema";

const authUserId = `test-${randomUUID()}`;

describe("table account", () => {
  let connected = false;

  beforeAll(async () => {
    try {
      await db.execute(sql`select 1`);
      connected = true;
    } catch {
      // Sans la cause : une erreur de connexion peut reprendre l'adresse de la base.
      throw new Error("Base de test injoignable.");
    }
  });

  afterAll(async () => {
    try {
      // Sans connexion, rien à nettoyer, et l'échec du delete afficherait l'hôte.
      if (connected) {
        await db.delete(account).where(eq(account.authUserId, authUserId));
      }
    } finally {
      await db.$client.end();
    }
  });

  it("refuse deux comptes pour le même utilisateur", async () => {
    await db.insert(account).values({ authUserId, email: "un@exemple.test" });

    const second = db
      .insert(account)
      .values({ authUserId, email: "deux@exemple.test" });

    await expect(second).rejects.toMatchObject({
      cause: { code: "23505", constraint: "account_auth_user_id_unique" },
    });
  });
});
