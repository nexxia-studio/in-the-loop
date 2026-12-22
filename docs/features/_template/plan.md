# Plan — [Nom de la feature]

**Spec** : `spec.md` · **Branche** : `feat/[nom]` · **Créé le** : [date]

<!-- Une tâche = 1–2 h max, un seul implementer, un seul commit. Si une tâche dépasse, découpe-la. -->
<!-- [security] obligatoire si la tâche touche une migration (`drizzle/`), le schéma ou la couche serveur qui impose `account_id` (`src/db/`), un rôle ou un droit de la base, l'auth ou la session, une clé d'accès, une action du registre, une action serveur qui écrit, ou les paiements. Tâche relue seule, puis security-auditor après le reviewer. -->

## Tâches
- [ ] **1. [Verbe + objet]**
  - Fichiers : `[chemin]`, `[chemin]`
  - Test à écrire d'abord : `[fichier.test.ts]` — « [comportement] »
  - Fini quand : [critère observable]
- [ ] **2. [Verbe + objet]** [security]
  - Fichiers : `src/db/[schéma].ts`, `drizzle/[…].sql` (généré par `drizzle-kit generate`, relu)
  - Test : [test d'isolation : un autre compte ne lit, ne modifie et ne supprime rien]
  - Fini quand : migration appliquée sur la branche Neon de test, `drizzle-kit check` sans erreur, test vert
- [ ] **3. …**

## Corrections QA
<!-- Alimenté par /qa. Même format que les tâches. -->

## Terminé
<!-- scribe déplace ici les tâches cochées avec la date. -->
