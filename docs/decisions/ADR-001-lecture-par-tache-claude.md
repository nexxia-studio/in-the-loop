# ADR-001 — Faire lire les vidéos par une tâche planifiée Claude

**Date** : 2026-12-22 · **Statut** : accepté

## Contexte
Chaque nouvelle vidéo doit être lue, résumée et comparée aux skills. La stack et les coûts dépendent de qui fait ce travail.

## Décision
Une tâche planifiée Claude lit et juge, sur l'abonnement d'Antoine. Elle n'a aucun connecteur : l'app lui remet un lot de travail complet et contrôle ses réponses avant de les enregistrer. Son prompt est versionné dans le repo.

## Alternatives écartées
- API Claude appelée par l'app — recommandée au départ (testable, immédiate), écartée par Antoine ; environ 11 $ par mois, estimation.
- Mixte, l'app résume et la tâche juge — deux systèmes à maintenir.

## Conséquences
- Une tâche Claude Code exige au moins un repo : elle reçoit un petit repo dédié, qui ne contient que ses consignes et ses autorisations (décidé par Antoine le 23/12/2026). Le prompt de référence reste versionné ici.
- Aucun coût en plus, mais les passages consomment l'abonnement et sautent quand sa limite est atteinte.
- La fonction est en aperçu : ses limites peuvent changer. L'app signale tout passage manqué.
- Pas d'analyse immédiate depuis l'app : une source ajoutée attend le passage suivant ou un lancement manuel.
- L'API Claude peut prendre la place de la tâche sans changer le format du lot.
