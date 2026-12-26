import { randomUUID } from "node:crypto";
import { inArray, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { findOrCreateAccount } from "../../src/db/accounts";
import { db } from "../../src/db/client";
import { account } from "../../src/db/schema";

const created: string[] = [];

function user() {
  const authUserId = `test-${randomUUID()}`;
  created.push(authUserId);
  return { authUserId, email: `${authUserId}@exemple.test` };
}

const rowsOf = (authUserId: string) =>
  db
    .select()
    .from(account)
    .where(inArray(account.authUserId, [authUserId]));

describe("compte de la session", () => {
  let connected = false;

  beforeAll(async () => {
    try {
      // Deux connexions ouvertes d'avance : les appels simultanés partent vraiment ensemble.
      await Promise.all([
        db.execute(sql`select pg_sleep(0.1)`),
        db.execute(sql`select pg_sleep(0.1)`),
      ]);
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
        await db.delete(account).where(inArray(account.authUserId, created));
      }
    } finally {
      await db.$client.end();
    }
  });

  it("deux premières connexions simultanées créent un seul compte", async () => {
    const session = user();

    const [first, second] = await Promise.all([
      findOrCreateAccount(session),
      findOrCreateAccount(session),
    ]);

    expect(first.id).toBe(second.id);
    expect(await rowsOf(session.authUserId)).toEqual([first]);
  });

  it("les connexions suivantes rendent le même compte", async () => {
    const session = user();
    const first = await findOrCreateAccount(session);

    const next = await findOrCreateAccount(session);

    expect(next).toEqual(first);
    expect(await rowsOf(session.authUserId)).toHaveLength(1);
  });

  it("ne rend jamais le compte d'un autre utilisateur", async () => {
    const one = user();
    const other = user();
    const first = await findOrCreateAccount(one);

    const second = await findOrCreateAccount(other);

    expect(second.id).not.toBe(first.id);
    expect(second).toMatchObject(other);
    expect(await findOrCreateAccount(one)).toEqual(first);
  });

  it("une erreur de la base ne reprend ni l'adresse e-mail ni la cause", async () => {
    // Postgres refuse l'octet nul : la requête échoue avec l'adresse dans ses paramètres.
    const session = { authUserId: "test-\0", email: "secret@exemple.test" };

    const access = findOrCreateAccount(session);

    await expect(access).rejects.toThrow(
      /^Compte illisible dans la base \(code 22021\)\.$/,
    );
    await expect(access).rejects.not.toHaveProperty("cause");
  });
});
