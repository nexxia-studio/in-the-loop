// @vitest-environment node
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint({
  cwd: fileURLToPath(new URL("../..", import.meta.url)),
});

const restrictionRules = ["no-restricted-imports", "no-restricted-syntax"];

async function isRefused(code: string, filePath: string): Promise<boolean> {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.some((message) =>
    restrictionRules.includes(message.ruleId ?? ""),
  );
}

describe("règle d'import de la base", () => {
  it.each([
    ["src/app/page.tsx", 'import { db } from "@/db/client";\nexport { db };'],
    ["src/app/page.tsx", 'import { db } from "../db/client";\nexport { db };'],
    ["src/proxy.ts", 'import { db } from "./db/client";\nexport { db };'],
    ["src/proxy.ts", 'import { db } from "./db/client.ts";\nexport { db };'],
    ["src/proxy.ts", 'import { db } from "@/db/./client";\nexport { db };'],
    ["src/proxy.ts", 'export * from "@/db/client";'],
    ["src/proxy.ts", 'export const load = () => import("@/db/client");'],
    ["src/proxy.ts", "export const load = () => import(`@/db/client`);"],
    ["src/proxy.ts", 'import { Pool } from "pg";\nexport { Pool };'],
    ["src/proxy.ts", 'export const load = () => import("pg");'],
    [
      "src/proxy.ts",
      'import { drizzle } from "drizzle-orm/node-postgres";\nexport { drizzle };',
    ],
    [
      "src/proxy.ts",
      'export const load = () => import("drizzle-orm/node-postgres/driver");',
    ],
    ["tests/factories/account.ts", 'export * from "../../src/db/client";'],
  ])(
    "refuse l'import du client hors de src/db (%s : %s)",
    async (path, code) => {
      const refused = await isRefused(code, path);

      expect(refused).toBe(true);
    },
  );

  it.each([
    ["src/db/accounts.ts", 'import { db } from "./client";\nexport { db };'],
    ["src/db/accounts.ts", 'import { db } from "@/db/client";\nexport { db };'],
    ["src/db/client.ts", 'import { Pool } from "pg";\nexport { Pool };'],
    ["src/proxy.ts", 'export * from "@/db/accounts";'],
    ["src/proxy.ts", 'export * from "drizzle-orm";'],
    ["tests/integration/a.test.ts", 'export * from "../../src/db/client";'],
  ])("laisse passer ce qui est permis (%s : %s)", async (path, code) => {
    const refused = await isRefused(code, path);

    expect(refused).toBe(false);
  });
});
