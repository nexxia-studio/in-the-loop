---
paths:
  - "drizzle/**"
  - "src/db/**"
  - "**/*.sql"
---
# Règles Postgres / Drizzle (Neon)

- Toute table métier : `id uuid default gen_random_uuid()`, `account_id uuid NOT NULL` vers `account`, `created_at timestamptz default now()`.
- Clés étrangères entre tables métier : composées avec `account_id`, vers un `UNIQUE (account_id, id)`. Une ligne ne pointe jamais vers un autre compte.
- Aucune requête hors de la couche serveur qui impose `account_id`. Le compte vient de la session, jamais du client.
- Montants : `integer` suffixé `_cents`. Statuts : `text` + `CHECK (status IN (...))`, pas d'enum Postgres.
- Index : sur chaque clé étrangère, sur `(account_id, <colonne filtrée>)` pour les listes. Unicité toujours par compte.
- Migrations : générées par Drizzle, relues, additives et rétrocompatibles, jamais modifiées après application. Retour arrière = nouvelle migration.
- Tests et previews : une branche Neon à part, jamais la base de production.
- Toute entrée d'API, réponses de la tâche Claude comprises : validée par schéma avant usage.
