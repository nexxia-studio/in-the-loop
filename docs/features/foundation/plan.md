# Plan — Le socle

**Spec** : `spec.md` · **Branche** : `feat/foundation` · **Créé le** : 2026-12-22

À exécuter sur le Mac d'Antoine : les tests d'intégration ont besoin de la branche Neon de test. Versions lues sur npm le 22/12/2026.

## Dépendances et raison
| Paquet | Raison |
| --- | --- |
| `next` 16, `react`, `typescript`, `tailwindcss` 4 | ADR-002 |
| `drizzle-orm` 0.45, `drizzle-kit` 0.31, `pg` | ADR-002. Drizzle 1.0 est encore en préversion ; `pg` est le pilote que Neon recommande sur Vercel |
| `@vercel/functions` | Ferme les connexions inactives avant la mise en veille |
| `@neon/auth` | ADR-006 |
| `zod` | Valider entrées et variables d'environnement |
| `shadcn` (composants copiés), `@phosphor-icons/react` | Charte |
| `vitest`, `@testing-library/react`, `@playwright/test`, `eslint`, `prettier` | Tests et crochet du kit |

## Avant la tâche 3, par Antoine
- Branche Neon `test` créée, mot de passe propriétaire réinitialisé, dossier relié.

## Tâches
- [ ] **1. Poser l'app vide et ses commandes**
  - Fichiers : `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`
  - Test à écrire d'abord : `src/app/page.test.tsx` — « affiche l'écran Sources »
  - Fini quand : `pnpm dev`, `test`, `lint`, `typecheck` et `e2e` passent. `CLAUDE.md`, `.claude/`, `docs/` et `.gitignore` du kit sont intacts.
- [ ] **2. Déclarer la charte**
  - Fichiers : `src/app/globals.css`, `src/app/fonts.ts`, `src/components/ui/button.tsx`, `src/components/ui/input.tsx`
  - Test à écrire d'abord : `src/app/tokens.test.ts` — « chaque couleur de DESIGN.md existe dans le thème, avec la même valeur »
  - Fini quand : test vert, aucun composant ne porte de couleur en dur.
- [ ] **3. Valider les variables et ouvrir la base** [security]
  - Fichiers : `src/env.ts`, `src/db/client.ts`, `drizzle.config.ts`, `.env.example`, `eslint.config.mjs`
  - Test à écrire d'abord : `src/env.test.ts` — « nomme la variable absente sans afficher de valeur » ; `src/db/client.lint.test.ts` — « refuse l'import du client hors de src/db »
  - Fini quand : C1 et C5 tenus, `server-only` en tête du client.
- [ ] **4. Créer la table `account`** [security]
  - Fichiers : `src/db/schema.ts`, `drizzle/[…].sql` (généré, relu)
  - Test à écrire d'abord : `tests/integration/account.test.ts` — « refuse deux comptes pour le même utilisateur »
  - Fini quand : migration appliquée sur la branche de test, `drizzle-kit check` sans erreur, test vert.
- [ ] **5. Limiter le rôle de l'app et protéger les tests** [security]
  - Fichiers : `tests/integration/setup.ts`, `tests/integration/role.test.ts`, `tests/integration/structure.test.ts`
  - Avant : Antoine crée le rôle `app` sur la branche `test` (`neon roles create --name app --access read_write --branch test`) et met son adresse dans `.env.local`. Une marque « base de test » est posée sur cette branche, pas en migration.
  - Test à écrire d'abord : « le rôle de l'app ne peut pas créer de table », « signale une table sans account_id », « signale une clé étrangère sans account_id »
  - Fini quand : C2, C3 et C4 tenus, et le rôle lit une table créée après lui.
- [ ] **6. Brancher la session et le compte** [security]
  - Fichiers : `src/auth/server.ts`, `src/auth/require-account.ts`, `src/db/accounts.ts`, `src/app/api/auth/[...path]/route.ts`, `src/proxy.ts`
  - Test à écrire d'abord : `src/auth/require-account.test.ts` — « refuse une adresse non admise sans créer de compte » ; `tests/integration/accounts.test.ts` — « deux premières connexions simultanées créent un seul compte »
  - Fini quand : A1, A4 et A7 tenus, les quatre points « à vérifier » de la spec ont une réponse écrite.
- [x] **7. Écrire les écrans de connexion** [security]
  - Fichiers : `src/app/auth/sign-in/`, `src/app/auth/reset-password/`, `e2e/sign-in.spec.ts`
  - Test à écrire d'abord : `e2e/sign-in.spec.ts` — « donne le même message pour un mauvais e-mail et un mauvais mot de passe »
  - Fini quand : A2, A3, A5 et A6 tenus. Aperçu à 390 px validé par Antoine. La page s'ouvre encore après expiration du cache de session (cookie `__Secure-neon-auth.local.session_data` supprimé, `session_token` gardé). Un intrus connecté ne tourne pas en boucle entre `/` et la connexion. A3 est prouvé par appel direct sur l'adresse Neon, inscription fermée ; `/api/auth` répond 404.
  - Audit de la tâche 6 :
    - A3 couvre `sign-up/email`, `sign-in/email-otp` et `sign-in/magic-link` : sur Neon, et en 404 sur `/api/auth`.
    - `/api/auth` n'est pas exposé : les écrans n'en utilisent aucun chemin.
    - Une session ouverte avant une réinitialisation ne marche plus après.
    - Des échecs répétés par un tiers ne bloquent pas Antoine (limite de tentatives) : **non tenu**, voir « Risques ouverts » de la spec, à trancher à la tâche 9.
    - L'écran de connexion ne suit aucune adresse de retour lue dans l'URL, et envoie en POST.
  - Close le 24/12/2026. Vérifié à la main sur `test` : page après expiration du cache, session d'un autre navigateur fermée après un nouveau mot de passe (60 s de délai au plus), déconnexion puis retour, A3 par appels directs. Aperçu validé. L'intrus sans boucle n'est prouvé que sur le faux Neon des tests.
  - **Non expliqué** : au premier essai de changement de mot de passe, « Sources » est resté affiché dans l'ancienne fenêtre plus d'une minute après. Cause non trouvée : ancienne fenêtre et fenêtre privée impossibles à distinguer, et les requêtes tracées ensuite portaient la nouvelle session. Non reproduit avec Chrome et Safari. À refaire en production (tâche 9).
- [x] **8. Écrire les écrans Sources et Skills vides**
  - Fichiers : `src/app/(app)/layout.tsx`, `src/app/(app)/page.tsx`, `src/app/(app)/skills/page.tsx`, `src/components/Dock.tsx`, `src/components/EmptyState.tsx`
  - Test à écrire d'abord : `src/components/Dock.test.tsx` — « indique l'entrée courante »
  - Fini quand : B1 et B2 tenus, parcours entier au clavier. Chaque `page.tsx` de `(app)` appelle `requireAccount()` (un layout ne suffit pas), et un test échoue si une page l'oublie.
- [x] **8 bis. Corriger les remarques de la critique et annoncer la panne du service de connexion** [security]
  - Fichiers : `src/app/auth/`, `src/auth/`, `src/app/(app)/error.tsx`, `e2e/`
  - Fini quand : remarques 1 à 6 et 8 de la critique traitées (7 laissée pour la première liste) ; en panne, « service indisponible » pour toute adresse et l'accès reste fermé.
- [ ] **9. Vérifier chaque PR et mettre en ligne** [security]
  - Fichiers : `.github/workflows/ci.yml`, `docs/architecture.md`
  - Avant : projet Vercel relié au repo, variables posées par Antoine, migration de production appliquée par lui, rôle `app` créé en production, adresse de l'app ajoutée aux domaines admis de Neon.
  - Test : une PR avec une erreur de typage est rouge.
  - Fini quand : D1 et D2 tenus. Le compte d'Antoine existe en production, puis l'inscription est fermée et « localhost » refusé. Aussi :
    - Une limite des POST par IP devant l'app, sur tous les chemins (pare-feu Vercel, disponibilité selon l'offre à vérifier), ou le risque accepté par écrit.
    - La longueur du code et le plafond d'essais par adresse sont vérifiés chez Neon.
    - Les réponses portent `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` et `Referrer-Policy`.
  - Reporté de la tâche 7, en production : se connecter dans un navigateur, changer le mot de passe dans un autre, puis recharger le premier après plus d'une minute. Attendu : la page de connexion. Sinon, ne pas mettre en ligne.
  - Blocage par un tiers : tranché (ADR-008). Alias secret en production, règle de limite des POST au pare-feu avant de brancher le domaine.
  - Reporté de la tâche 8 bis : un délai maximum sur tous les appels à Neon Auth (proxy, connexion, mot de passe oublié). Quand Neon ne répond pas du tout, la page finit par afficher « Le service de connexion est indisponible… » au lieu de rester en attente, et l'accès reste fermé. Test : un appel qui ne répond jamais.
  - Audit de la tâche 6 : créer l'utilisateur d'Antoine dès l'activation de Neon Auth en production et fermer l'inscription avant la mise en ligne ; vérifier qu'il n'y a qu'un utilisateur ; `NEON_AUTH_COOKIE_SECRET` propre à la production ; vérifier que le rôle `app` peut se connecter ; noter dans `gotchas.md` que recréer l'utilisateur Neon donne un compte vide.

## Relecture
- Bloc 1 : tâches 1 et 2. Tâches 3 à 7 et 9 relues une par une, puis `security-auditor`. Tâche 8 seule.

## Corrections QA
<!-- Alimenté par /qa. Même format que les tâches. -->
- [x] P1 : aucune ancienne erreur pendant un nouvel envoi, sur la connexion et « Mot de passe oublié » (`9862c4e`).
- [ ] À confirmer avec VoiceOver : envoi par Entrée depuis le champ fautif, l'erreur est-elle annoncée ?

## Terminé
<!-- scribe déplace ici les tâches cochées avec la date. -->
