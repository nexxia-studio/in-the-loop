import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { openOwner } from "./setup";

// Métier : toute table du schéma public sauf `account`, que les autres désignent.
const BUSINESS_TABLES = `
  select oid, relname from pg_class
  where relnamespace = 'public'::regnamespace
    and relkind in ('r', 'p')
    and relname <> 'account'`;

async function findViolations(client: Client): Promise<string[]> {
  const { rows } = await client.query<{ violation: string }>(`
    with business as (${BUSINESS_TABLES})
    select 'table ' || relname || ' : account_id NOT NULL absent' as violation
    from business
    where not exists (
      select from pg_attribute
      where attrelid = business.oid and attname = 'account_id'
        and attnotnull and not attisdropped
    )
    union all
    -- account_id doit désigner account_id : même rang des deux côtés de la clé.
    select 'clé étrangère ' || conname || ' : account_id absent'
    from pg_constraint
    where contype = 'f'
      and conrelid in (select oid from business)
      and confrelid in (select oid from business)
      and not exists (
        select from unnest(conkey, confkey) as pair (source, target)
        join pg_attribute s on s.attrelid = conrelid and s.attnum = pair.source
        join pg_attribute t on t.attrelid = confrelid and t.attnum = pair.target
        where s.attname = 'account_id' and t.attname = 'account_id'
      )
  `);
  return rows.map((row) => row.violation);
}

describe("structure des tables métier", () => {
  let owner: Client;

  beforeAll(async () => {
    owner = await openOwner();
  });

  afterAll(async () => {
    await owner?.end();
  });

  // Les tables fautives ne sont jamais validées : invisibles des autres sessions, puis annulées.
  async function violationsAfter(statements: string) {
    await owner.query("begin");
    try {
      await owner.query(statements);
      return await findViolations(owner);
    } finally {
      await owner.query("rollback");
    }
  }

  const unique = (prefix: string) =>
    `${prefix}_${randomUUID().replaceAll("-", "")}`;

  it("n'a aucune faute dans la base", async () => {
    const violations = await findViolations(owner);

    expect(violations).toEqual([]);
  });

  it("signale une table sans account_id", async () => {
    const missing = unique("missing");
    const nullable = unique("nullable");

    const violations = await violationsAfter(
      `create table public.${missing} (id uuid);
       create table public.${nullable} (account_id uuid)`,
    );

    expect(violations).toContain(
      `table ${missing} : account_id NOT NULL absent`,
    );
    expect(violations).toContain(
      `table ${nullable} : account_id NOT NULL absent`,
    );
  });

  it("signale une clé étrangère sans account_id", async () => {
    const parent = unique("parent");
    const child = unique("child");
    const key = unique("fk");

    const violations = await violationsAfter(
      `create table public.${parent} (id uuid primary key, account_id uuid not null);
       create table public.${child} (
         account_id uuid not null,
         parent_id uuid constraint ${key} references public.${parent} (id)
       )`,
    );

    expect(violations).toEqual(
      expect.arrayContaining([`clé étrangère ${key} : account_id absent`]),
    );
  });
});
