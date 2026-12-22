# Plan — Décider et greffer

**Spec** : `spec.md` · **Branche** : `feat/apply-proposal` · **Créé le** : 2026-12-22

Demande la tranche 2 fusionnée. Aucune migration.

## Dépendances
Aucune prévue. La comparaison mot à mot s'écrit à la main : deux textes de 4 000 caractères au plus. Si la tâche 3 dépasse 80 lignes, proposer le paquet `diff` à Antoine au lieu d'insister.

## Tâches
- [ ] **0. Comparer ce plan au code**
  - Aucun code. Vérifier que `proposal` a bien `status`, `rejection_reason`, `decided_at` et `applied_at`, que `syncSkill` existe, et que le `CHECK` porte les quatre états. Corriger les chemins.

- [ ] **1. Changer l'état d'une proposition** [security]
  - Fichiers : `src/db/proposals.ts`
  - Test à écrire d'abord : `tests/integration/proposals.test.ts` — « refuse de greffer une proposition non validée », « deux décisions simultanées : une seule passe », « refuse toute action sur une proposition remplacée », « un autre compte ne lit et ne modifie rien »
  - `getProposal`, `changeProposalStatus(account, id, from, to)`, `saveRejectionReason`. L'état attendu est dans la condition de mise à jour : aucune ligne modifiée veut dire « changée entre-temps ».
  - Revenir en arrière efface `decided_at`, `applied_at` et la raison du refus, selon le pas annulé.
  - Fini quand : C2 et C2 ter tenus côté base.

- [ ] **2. Dire si une proposition est à revoir** [security]
  - Fichiers : `src/proposals/check-freshness.ts`, `src/db/skills.ts`
  - Test à écrire d'abord : `src/proposals/check-freshness.test.ts` — « à revoir si le passage a disparu », « pas à revoir s'il est seulement coupé autrement », « un ajout pur est à revoir si son fichier a disparu », « donne la dernière version connue si GitHub ne répond pas »
  - Même comparaison que le contrôle des réponses de la tranche 2 : une seule fonction, déplacée si besoin. Délai de 5 s sur GitHub.
  - Fini quand : C4 et C4 bis tenus.

- [ ] **3. Comparer deux textes et préparer la copie**
  - Fichiers : `src/proposals/word-diff.ts`, `src/proposals/copy-text.ts`
  - Test à écrire d'abord : `src/proposals/word-diff.test.ts` — « marque les mots ajoutés et retirés », « ne marque rien si plus de la moitié change » ; `src/proposals/copy-text.test.ts` — « suit le format de la spec, avec une et trois modifications », « garde les retours à la ligne du texte »
  - Fini quand : C3 tenu côté fonction.

- [ ] **4. Écrire les actions** [security]
  - Fichiers : `src/app/(app)/proposals/[id]/actions.ts`, `src/app/(app)/sources/[id]/actions.ts`, `src/db/verdicts.ts`, `src/db/sources.ts`
  - Test à écrire d'abord : `tests/integration/decisions.test.ts` — « greffer avertit si l'empreinte du skill n'a pas changé », « greffer marche quand GitHub ne répond pas », « rejuger garde les anciens verdicts », « l'avis sur un verdict d'un autre compte est refusé »
  - `validateProposal`, `rejectProposal`, `applyProposal`, `undoDecision`, `addRejectionReason`, `setVerdictFeedback`, `markSourceReviewed`. `requeueSource` accepte maintenant `judged`.
  - L'avertissement de C5 ne s'affiche que si le skill a pu être relu.
  - Fini quand : C2 bis, C4 ter, C5 et C7 tenus.

- [ ] **5. Compter** [security]
  - Fichiers : `src/db/skills.ts`, `src/db/sources.ts`, `src/db/bet.ts`
  - Test à écrire d'abord : `tests/integration/counts.test.ts` — « refuser puis annuler fait baisser puis remonter le compteur », « un ancien verdict ne compte plus », « la liste et l'écran Skills donnent le même total » ; `tests/integration/bet.test.ts` — « ne prend que les 10 premiers repos relus », « un verdict faux compte même après un nouveau jugement »
  - Une seule définition de « à greffer », utilisée par la liste, la fiche et l'écran Skills. Les compteurs se calculent, ils ne s'enregistrent pas.
  - Fini quand : C6, C6 bis et C7 bis tenus côté base.

- [ ] **6. Écrire l'écran Proposition**
  - Fichiers : `src/app/(app)/proposals/[id]/page.tsx`, `loading.tsx`, `not-found.tsx`, `src/components/ChangeCard.tsx`, `src/components/Cable.tsx`, `src/components/ProposalActions.tsx`, `src/components/CopyButton.tsx`
  - Test à écrire d'abord : `src/components/ProposalActions.test.tsx` — « montre Copier seulement une fois validée », « désactive les boutons pendant l'appel » ; `src/components/CopyButton.test.tsx` — « affiche le texte si le presse-papiers est refusé »
  - Le câble est un SVG `aria-hidden`, derrière les cartes, tracé une fois, immédiat si le mouvement est réduit. Mots ajoutés dans `<ins>`, mots retirés dans `<del>`.
  - Fini quand : captures de chaque état, avec trois modifications et un passage de 1 500 caractères. Contraste mesuré là où le câble passe derrière le verre. Aperçu validé par Antoine sur son iPhone.

- [ ] **7. Écrire l'écran Skills et compléter la fiche**
  - Fichiers : `src/app/(app)/skills/page.tsx`, `src/components/SkillCard.tsx`, `src/components/BetProgress.tsx`, `src/components/VerdictFeedback.tsx`, `src/app/(app)/page.tsx`, `src/app/(app)/sources/[id]/page.tsx`
  - Test à écrire d'abord : `src/components/SkillCard.test.tsx` — « écrit le compteur en toutes lettres, au singulier et au pluriel » ; `src/components/VerdictFeedback.test.tsx` — « indique l'avis choisi autrement que par la couleur »
  - Fini quand : le filtre par skill tient au retour arrière.

- [ ] **8. Jouer le parcours dans un navigateur**
  - Fichiers : `e2e/apply-proposal.spec.ts`
  - Test : scénarios 1 à 5.
  - Fini quand : test vert, suite complète verte.

## Après la fusion
- Jouer le scénario 6 en production.
- Corriger les trois sous-skills de design selon l'essai (action déjà notée dans `docs/journey.md`).

## Relecture
- Tâches 1, 2, 4 et 5 une par une, puis `security-auditor`. Tâche 3 seule. Bloc final : tâches 6 à 8.

## Corrections QA
<!-- Alimenté par /qa. Même format que les tâches. -->

## Terminé
<!-- scribe déplace ici les tâches cochées avec la date. -->
