# ADR-004 — Lire les skills sur GitHub sans jamais y écrire

**Date** : 2026-12-22 · **Statut** : proposé (accepté à la fusion de la PR)

## Contexte
Un verdict compare une source au contenu actuel d'un skill. Aucun skill ne doit changer sans la validation d'Antoine.

## Décision
L'app lit `nexxia-studio/nexxia-skills` avec un accès en lecture seule. Antoine greffe lui-même, puis marque la proposition comme greffée. Un skill absent du repo ne reçoit pas de verdict.

## Alternatives écartées
- Copier le contenu des skills à la main dans l'app — périmé au premier changement.
- Ouvrir une PR depuis l'app — donne un droit d'écriture à un outil nourri de contenu tiers ; à revoir en V2.

## Conséquences
- 6 skills sur 16 fiches sont comparables au départ. Les autres le deviennent quand ils entrent dans `nexxia-skills`.
- Chaque verdict garde la version du skill comparée : on sait quand il est dépassé.
