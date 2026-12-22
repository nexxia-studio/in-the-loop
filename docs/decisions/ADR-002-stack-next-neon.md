# ADR-002 — Construire sur Next.js, Drizzle et Neon

**Date** : 2026-12-22 · **Statut** : accepté

## Contexte
Le point de départ d'Antoine est React + Supabase. L'app a besoin d'une API, de traitements planifiés côté serveur, et doit pouvoir être importée dans BeMyBrain.

## Décision
Next.js + TypeScript, Drizzle, Postgres chez Neon (Francfort), hébergement Vercel. Connexion par l'authentification incluse dans Neon.

## Alternatives écartées
- React + Supabase payant — dès 25 $ par mois pour un outil perso.
- React + Supabase gratuit — deux projets actifs au maximum, déjà pris par gymbook-prod et gymbook-staging.

## Conséquences
- Même socle que BeMyBrain : import plus simple.
- L'isolation des comptes est imposée par la couche serveur et par les clés étrangères, pas par la RLS.
- Les règles et agents du kit écrits pour Supabase sont à adapter au socle.
