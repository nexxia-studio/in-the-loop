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
- Migrations : générées par Drizzle (`drizzle-kit generate`), relues, additives et rétrocompatibles, jamais modifiées après application. Retour arrière = nouvelle migration. Jamais `drizzle-kit push` : il change la base sans laisser de migration.
- Tests et previews : une seule branche Neon de test, partagée, créée en schéma seul (`--schema-only`). Jamais la base de production. Une seule PR ouverte à la fois avec une migration.
- Production : Antoine applique la migration lui-même, avant la fusion (ADR-005). Un agent s'arrête à la branche de test.
- Adresses de production : celle du rôle limité vit dans Vercel, celle du rôle propriétaire reste dans la console Neon. `.env.local` ne contient que celles d'une branche de test.
- Deux rôles : l'app se connecte avec un rôle limité à lire et écrire (`DATABASE_URL`, avec pooler). Le rôle propriétaire sert aux migrations seulement (`DATABASE_URL_UNPOOLED`, connexion directe).
- Pas de RLS (ADR-002). L'isolation tient à la couche serveur, aux clés étrangères composées et au test à deux comptes : les trois sont obligatoires. Une API Neon qui expose la base au navigateur (Data API) reste désactivée.
- Toute entrée d'API, réponses de la tâche Claude comprises : validée par schéma avant usage.
