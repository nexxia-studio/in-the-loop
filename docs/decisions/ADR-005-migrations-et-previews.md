# ADR-005 — Appliquer les migrations à la main et partager une branche de test

**Date** : 2026-12-22 · **Statut** : accepté

## Contexte
L'offre gratuite de Neon ne protège pas la branche de production. Une branche enfant hérite de ses données et de ses mots de passe.

## Décision
Antoine applique lui-même chaque migration en production, avant de fusionner la PR qui en dépend. Tests et previews partagent une seule branche Neon de test, créée en schéma seul.

## Alternatives écartées
- Migration à chaque déploiement Vercel — une erreur part en production sans relecture.
- Une branche Neon par preview — l'intégration Neon-Vercel la crée depuis la branche par défaut, donc avec les données de production.

## Conséquences
- L'adresse du rôle propriétaire reste dans la console Neon. Antoine la copie le temps de la commande, sans l'écrire dans un fichier. Vercel ne reçoit que celle du rôle limité.
- Une migration additive passe avant le code : l'ancienne version de l'app doit continuer à marcher.
- Deux PR ouvertes avec des migrations se voient sur la branche de test : une seule à la fois.
- L'intégration Neon-Vercel n'est pas installée. Les variables se posent à la main dans Vercel.
- À revoir si l'app a d'autres utilisateurs, ou avec une offre Neon payante.
