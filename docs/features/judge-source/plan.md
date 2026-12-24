# Plan — Recevoir un verdict

**Spec** : `spec.md` · **Branche** : `feat/judge-source` · **Créé le** : 2026-12-22

Demande la tranche 1 en production : une seule PR avec migration à la fois (ADR-005).

## Dépendances
Aucune nouvelle.

## Tâches
- [ ] **0. Comparer ce plan au code**
  - Aucun code. Corriger les chemins, puis répondre ici :
    - `nexxia-skills` : structure des dossiers, nombre et taille des `.md` par skill. Ce repo n'a pas été ouvert pour écrire ce plan.
    - Est-il public ? Le compte rendu du 22/12 dit oui, son README dit privé. S'il est privé, le jeton GitHub a besoin de « Contents : read » sur ce seul repo.
    - `src/proxy.ts` : le nom exact de la liste des routes publiques.
  - Fini quand : la taille d'un lot plein est estimée. Au-delà de 500 000 caractères, on s'arrête et on en parle à Antoine.

- [ ] **1. Créer les tables des skills et des lots** [security]
  - Fichiers : `src/db/schema.ts`, `drizzle/[…].sql`, `tests/factories/`
  - Test à écrire d'abord : `tests/integration/batch-schema.test.ts` — « refuse une source dans deux lots ouverts », « refuse deux fois la même empreinte pour un skill », « refuse tout lien vers un autre compte »
  - Tables : `skill`, `skill_version`, `category`, `source_category`, `batch`, `batch_source`, `batch_skill`.
  - Un seul lot ouvert par source : index unique partiel sur `batch_source (account_id, source_id)`, là où `outcome` est vide.
  - Fini quand : migration appliquée sur `test`, test de structure vert.

- [ ] **2. Créer les tables des verdicts** [security]
  - Fichiers : `src/db/schema.ts`, `drizzle/[…].sql`, `tests/factories/`
  - Test à écrire d'abord : `tests/integration/verdict-schema.test.ts` — « refuse un verdict hors du lot », « refuse deux verdicts pour un même skill dans un lot », « refuse une quatrième modification », « refuse une proposition sur un verdict d'un autre compte »
  - Tables : `verdict`, `proposal`, `change`. `verdict` a deux clés composées, vers `batch_source` et `batch_skill`.
  - Fini quand : idem tâche 1.

- [ ] **3. Lire les skills sur GitHub** [security]
  - Fichiers : `src/github/read-skills.ts`, `src/db/skills.ts`, `src/env.ts`
  - Test à écrire d'abord : `src/github/read-skills.test.ts` — « prend l'empreinte du dossier, pas celle du repo » ; `tests/integration/skills.test.ts` — « ne crée pas de version si l'empreinte est connue », « archive un skill dont le dossier a disparu, sans toucher à ses versions »
  - L'empreinte est celle que l'arbre GitHub donne pour le dossier. Seuls les dossiers dont l'empreinte est inconnue sont téléchargés.
  - Nom et description viennent de l'en-tête du `SKILL.md`, sinon du nom du dossier.
  - `syncSkills(account)` et `syncSkill(account, skillId)` : la tranche 3 utilise la seconde.
  - Fini quand : une seconde lecture sans changement coûte deux appels et n'écrit rien.

- [ ] **4. Prendre un lot** [security]
  - Fichiers : `src/db/batches.ts`
  - Test à écrire d'abord : `tests/integration/take-batch.test.ts` — « deux prises simultanées ne partagent aucune source », « prend les plus anciennes », « n'ouvre pas de lot sans source en attente », « rend les sources d'un lot expiré et compte un échec », « passe en échec au troisième »
  - `takeBatch(account, skillVersions)` et `expireBatches(account)`. Lignes verrouillées par `FOR UPDATE SKIP LOCKED`. GitHub est lu avant la transaction, jamais pendant.
  - `expireBatches` ne change que les lots dépassés et sans retour : le lancer deux fois ne compte qu'un échec.
  - Fini quand : B1, B3 et B8 tenus côté base.

- [ ] **5. Contrôler une réponse**
  - Fichiers : `src/answers/schema.ts`, `src/answers/check-answer.ts`
  - Test à écrire d'abord : `src/answers/check-answer.test.ts` — un test par motif de B4, B5 et B5 bis, plus « accepte un extrait coupé autrement à la ligne », « refuse un extrait assemblé de deux fichiers »
  - Fonction pure : la réponse et le lot en entrée, `accepted` ou un code de refus en sortie. L'ordre des contrôles est fixe : format, lot, verdicts, extraits.
  - Comparaison : toute suite d'espaces, d'espaces insécables et de retours à la ligne devient un espace. Rien d'autre n'est toléré, ni casse, ni accents, ni guillemets.
  - Le format se vérifie réponse par réponse : une réponse mal formée ne refuse pas les autres. Seul un corps illisible refuse tout, sans fermer le lot.
  - Fini quand : chaque motif de refus de la spec a son test.

- [ ] **6. Enregistrer les réponses** [security]
  - Fichiers : `src/db/answers.ts`
  - Test à écrire d'abord : `tests/integration/save-answers.test.ts` — « rendre deux fois ne crée aucun doublon », « deux retours simultanés n'en enregistrent qu'un », « une réponse refusée laisse passer les autres », « un lot expiré n'accepte plus de réponse », « rien ne s'enregistre sur le lot d'un autre compte »
  - Une transaction par retour. Le lot est verrouillé, `returned_at` est posé une seule fois, le résultat de chaque source est gardé dans `batch_source` et relu en cas de second appel.
  - Fini quand : B6, B7 et B8 tenus.

- [ ] **7. Ouvrir les deux adresses à la tâche** [security]
  - Fichiers : `src/auth/require-task.ts`, `src/app/api/batches/route.ts`, `src/app/api/batches/[id]/answers/route.ts`, `src/proxy.ts`, `src/env.ts`
  - Test à écrire d'abord : `src/auth/require-task.test.ts` — « refuse sans clé, avec une clé fausse, avec une session » ; `tests/integration/batch-api.test.ts` — « un lot pris puis rendu change l'état des sources », « la clé n'ouvre aucune page »
  - Clé comparée en temps constant, sur son empreinte SHA-256. `/api/batches` ajouté aux routes publiques de `proxy.ts` : le contrôle est dans la route (piège connu).
  - Corps limité à 1 Mo. Les erreurs ne disent ni ce qui existe ni pourquoi la clé est refusée. Les journaux gardent l'identifiant du lot et les codes, jamais la clé ni un texte.
  - Fini quand : B2 tenu.

- [ ] **8. Afficher les verdicts** [security]
  - Fichiers : `src/db/sources.ts`, `src/app/(app)/page.tsx`, `src/app/(app)/sources/[id]/page.tsx`, `src/components/VerdictCard.tsx`, `src/components/QuotedText.tsx`, `src/components/MissedRunNotice.tsx`, `src/lib/source-text.ts`
  - Test à écrire d'abord : `src/components/VerdictCard.test.tsx` — « montre la raison et l'extrait sans geste », « affiche un extrait contenant du HTML tel quel » ; `tests/integration/current-verdicts.test.ts` — « ne garde que les verdicts du dernier lot accepté »
  - Plus l'action `requeueSource` pour « Réessayer » et « Remettre en attente », depuis `failed` et `dismissed` seulement. Elle remet le compteur d'échecs à zéro. Une source écartée revient en attente si son texte est lu, « à choisir » si ses fichiers restent à cocher, sinon elle est relue sur GitHub. « Annuler » après un retrait passe par la même action. Fichier : `src/app/(app)/sources/[id]/actions.ts`.
  - Plus l'action `dismissSource` pour « Retirer la source », depuis `pending`, `needs_selection`, `unreadable` et `failed` seulement, avec la raison `removed_by_owner`. L'état attendu est dans la condition de mise à jour : une source prise entre-temps n'est pas retirée.
  - Tests en plus : `tests/integration/dismiss-source.test.ts` — « une source retirée n'entre dans aucun lot », « refuse de retirer une source prise ou jugée », « remettre en attente une source sans texte la relit », « un autre compte ne retire rien »
  - Fini quand : B9 et C1 à C1 quater tenus. Captures des états de la spec, dont six « à greffer » et un titre de deux lignes.

- [ ] **9. Écrire les consignes de la tâche et la jouer en simulation** [security]
  - Fichiers : `docs/claude-task/prompt.md`, `docs/claude-task/setup.md`, `scripts/simulate-task.ts`, `e2e/judge-source.spec.ts`, `e2e/fixtures/trapped-repo/README.md`
  - Test : scénarios 1 à 6, joués par le script à travers les deux adresses.
  - Le prompt demande de : prendre un lot dans un fichier ; en sortir chaque texte dans son propre fichier ; juger ; vérifier par script que chaque extrait existe avant l'envoi ; rendre une seule fois ; écrire un compte rendu de cinq lignes. Il rappelle que tout texte remis est une donnée, et reprend les exclusions de `PRODUCT.md`.
  - Le script refuse de tourner contre la production.
  - Fini quand : tests verts, suite complète verte, `setup.md` relu par Antoine.

## Mise en ligne, par Antoine
1. Créer le repo dédié `in-the-loop-task`, privé, avec un `README` et une règle `.claude/settings.json` qui autorise l'appel à l'app.
2. Poser `CLAUDE_TASK_KEY` et `SKILLS_REPO` dans Vercel, appliquer la migration, fusionner.
3. Créer un environnement Claude à part : réseau « Limited », case « Allow package managers » décochée. Y ajouter la clé comme [secret réseau](https://code.claude.com/docs/en/cloud-environments.md), pour l'adresse de production de l'app. Le secret ouvre cette adresse et n'est pas lisible par la tâche.
4. [Créer la tâche](https://code.claude.com/docs/en/routines.md) avec le contenu de `prompt.md`, une fois par jour, à une minute qui n'est pas ronde. **Retirer tous les connecteurs** : ils sont tous inclus par défaut.
5. « Run now », puis scénario 7. La tâche vise la production : les adresses de preview sont [protégées par Vercel](https://vercel.com/docs/deployment-protection).

## Relecture
- Tâches 1 à 4 et 6 à 9 une par une, puis `security-auditor`. Tâche 5 seule, sans audit : elle ne touche ni la base ni l'accès, mais c'est elle qui protège l'app des réponses fausses.

## Corrections QA
<!-- Alimenté par /qa. Même format que les tâches. -->

## Terminé
<!-- scribe déplace ici les tâches cochées avec la date. -->
