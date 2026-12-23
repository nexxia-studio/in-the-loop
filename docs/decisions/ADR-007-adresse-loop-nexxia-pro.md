# ADR-007 — Servir l'app sur loop.nexxia.pro

**Date** : 2026-12-23 · **Statut** : accepté

## Contexte
La spec du socle se contentait d'une adresse `vercel.app`. Antoine possède `nexxia.pro` et veut y héberger l'app.

## Décision
La production répond sur `https://loop.nexxia.pro`, un sous-domaine relié au projet Vercel par un enregistrement CNAME.

## Alternatives écartées
- Garder l'adresse `vercel.app` — il faudrait la remplacer plus tard dans Neon et dans la tâche Claude.
- Confier les serveurs de noms de `nexxia.pro` à Vercel — inutile pour un sous-domaine, et risqué pour le site et les e-mails existants.

## Conséquences
- Un seul enregistrement DNS s'ajoute, `loop`. Le reste de `nexxia.pro` ne change pas.
- Neon n'accepte la connexion que depuis les adresses admises : `https://loop.nexxia.pro` sur `production`, celles des previews sur `test`.
- La tâche Claude (tranche 2) visera cette adresse.
- Marche à suivre : [go-live.md](../features/foundation/go-live.md).
