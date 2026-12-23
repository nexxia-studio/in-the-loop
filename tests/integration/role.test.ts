import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { openApp, openOwner, openTestDatabase } from "./setup";

describe("garde-fou de la suite", () => {
  it("refuse de démarrer sans adresse, en nommant la variable", async () => {
    const opening = openTestDatabase("DATABASE_URL", undefined);

    await expect(opening).rejects.toThrow(/^DATABASE_URL absente\.$/);
  });

  it("refuse une base qui n'est pas marquée comme base de test", async () => {
    // La base d'administration du même serveur ne porte pas la marque.
    const url = new URL(process.env.DATABASE_URL!);
    url.pathname = "/postgres";

    const opening = openTestDatabase("DATABASE_URL", url.href);

    await expect(opening).rejects.toThrow(
      /^DATABASE_URL : base non marquée comme base de test\.$/,
    );
  });

  it("ne reprend ni l'adresse ni la cause quand la connexion échoue", async () => {
    const url = "postgres://app:factice@hote.invalid/factice";

    const opening = openTestDatabase("DATABASE_URL", url);

    await expect(opening).rejects.toThrow(
      /^DATABASE_URL : connexion impossible\.$/,
    );
    await expect(opening).rejects.not.toHaveProperty("cause");
  });

  it("retire l'adresse du propriétaire de l'environnement des tests", () => {
    const names = Object.keys(process.env);

    expect(names).not.toContain("DATABASE_URL_UNPOOLED");
  });
});

describe("rôle de l'app", () => {
  let app: Client;

  beforeAll(async () => {
    app = await openApp();
  });

  afterAll(async () => {
    await app?.end();
  });

  // Dans une transaction annulée : un rôle trop large ne laisse aucune trace.
  async function attempt(statement: string) {
    await app.query("begin");
    try {
      await app.query(statement);
    } finally {
      await app.query("rollback");
    }
  }

  it("n'est ni propriétaire ni membre de neon_superuser", async () => {
    const { rows } = await app.query(
      `select
         pg_has_role(current_user, 'neon_superuser', 'member') as superuser_member,
         (select count(*)::int from pg_class where relowner = current_user::regrole) as relations,
         (select count(*)::int from pg_namespace where nspowner = current_user::regrole) as schemas,
         (select count(*)::int from pg_database where datdba = current_user::regrole) as databases`,
    );

    expect(rows[0]).toEqual({
      superuser_member: false,
      relations: 0,
      schemas: 0,
      databases: 0,
    });
  });

  it("le rôle de l'app ne peut pas créer de table", async () => {
    const creation = attempt("create table public.forbidden (id uuid)");

    await expect(creation).rejects.toMatchObject({ code: "42501" });
  });

  it("ne peut pas modifier une table", async () => {
    const change = attempt("alter table public.account add column extra text");

    await expect(change).rejects.toMatchObject({ code: "42501" });
  });

  it("ne peut pas supprimer une table", async () => {
    const removal = attempt("drop table public.account");

    await expect(removal).rejects.toMatchObject({ code: "42501" });
  });

  it("lit une table créée après lui", async () => {
    const owner = await openOwner();
    // Validée pour être visible de l'app, donc conforme : structure.test.ts tourne en parallèle.
    const table = `probe_${randomUUID().replaceAll("-", "")}`;
    try {
      await owner.query(
        `create table public.${table} (account_id uuid not null)`,
      );

      const { rows } = await app.query(`select * from public.${table}`);

      expect(rows).toEqual([]);
    } finally {
      try {
        await owner.query(`drop table if exists public.${table}`);
      } finally {
        await owner.end();
      }
    }
  });
});
