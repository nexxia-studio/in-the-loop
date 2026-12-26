# ADR-008 — Adresse de connexion secrète en production et limite des POST au pare-feu

**Date** : 2026-12-24 · **Statut** : accepté

## Contexte
Toutes les demandes de connexion partent vers Neon depuis le serveur de l'app, et Neon limite les essais.
Un tiers qui connaît l'adresse admise peut donc épuiser ses essais et bloquer Antoine, ou tenter de deviner un code de réinitialisation.
Le dépôt est public : une adresse écrite ici ou dans un commit est connue.

## Décision
1. En production, `ALLOWED_EMAIL` est un alias réservé à cette app, avec une partie aléatoire. Il n'est écrit dans aucun fichier, commit, ticket ou conversation : seulement dans Neon et dans Vercel. Les previews gardent l'adresse actuelle.
2. Une règle du pare-feu Vercel limite les POST par visiteur, créée avant la mise en ligne.

| Champ | Valeur |
| --- | --- |
| Condition | Méthode égale à `POST`, sans condition de chemin |
| Comptage | Fenêtre fixe de 10 minutes (600 s), par adresse IP |
| Limite | 20 requêtes |
| Au-delà | Réponse 429 |

**Pourquoi aucun chemin.** Vérifié le 24/12 sur un build de production local : l'envoi du formulaire de connexion est exécuté même posté sur `/auth/sign-up`, `/auth/magic-link`, `/api/auth/x` ou `/favicon.ico`. Une règle limitée à `/auth/sign-in` et `/auth/reset-password` se contourne.

**Pourquoi 20.** Les seuls POST de l'app sont la connexion, le mot de passe oublié et la déconnexion. Un parcours complet avec plusieurs erreurs en fait une dizaine. La navigation est en GET.

## Alternatives écartées
- Compteur par visiteur dans l'app : une table et du code pour ce que le pare-feu fait déjà.
- Règle sur les deux pages de connexion : contournable (ci-dessus).

## Conséquences
- L'offre Hobby permet une règle de limite par projet : elle est prise.
- La règle ne protège pas d'un attaquant à plusieurs adresses IP. Seul l'alias le fait, tant qu'il reste secret.
- Au-delà de la limite, l'écran de connexion n'a pas de message prévu : la réponse 429 vient de Vercel, pas de l'app.
- À vérifier chez Vercel : les compteurs seraient tenus par région, et en IPv6 changer d'adresse est facile.
- Les GET ne sont pas limités. Un visiteur avec un faux cookie de session fait toujours partir un appel à Neon par page.
- La tâche Claude (tranche 2) enverra des POST : ajuster la condition à ce moment, en n'excluant que ses chemins exacts.
- Un code de réinitialisation part vers l'alias : il doit arriver dans la boîte d'Antoine.
- Marche à suivre : [go-live.md](../features/foundation/go-live.md).
