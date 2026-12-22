import { existsSync } from "node:fs";

import { defineConfig } from "drizzle-kit";

// Une variable déjà posée dans le shell l'emporte sur le fichier (migration de production, ADR-005).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    // Rôle propriétaire, réservé aux migrations : l'app ne lit jamais cette variable.
    url: process.env.DATABASE_URL_UNPOOLED ?? "",
  },
});
