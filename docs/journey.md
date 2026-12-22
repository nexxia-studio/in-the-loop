# Parcours SaaS — In the Loop

Dernière mise à jour : 2026-12-22

## En deux lignes
Veille tech automatique qui transforme vidéos et repos en améliorations des skills Claude d'Antoine. Cadrage fait, architecture à faire.

## Phases

| Phase | Statut | Document | Note |
| --- | --- | --- | --- |
| 1. Cadrage | fait | PRODUCT.md, docs/glossary.md | Validé par Antoine le 22/12 |
| 2. Validation (bloquante) | reportée : outil perso | docs/customer.md, docs/experiments.md, docs/offer.md | À reprendre si le produit est vendu |
| 3. Marque | reportée : outil perso | docs/positioning.md | Nom de travail « In the Loop », non vérifié (domaine, marques) |
| 4. Architecture (bloquante) | à faire | docs/architecture.md, docs/decisions/ | |
| 5. Juridique | reportée : outil perso | docs/legal.md | |
| 6. Design | à faire | DESIGN.md | Charte propre ; sous-skills UX, web design et front-end à écrire avant |
| 7. Socle | à faire | docs/handoff.md | |
| 8. Modules | à faire | docs/modules/, docs/features/ | |
| 9. Lancement | à faire | docs/launch.md | |
| 10. Mesure | à faire | docs/metrics.md | |

Statuts : à faire · en cours · en attente de preuve · fait · reportée : raison · passée : raison

## Réponses d'entrée
1. Idée et croyance la plus risquée : veille tech active et automatique ; le pari est qu'elle débouche sur des skills améliorés.
2. Pour qui, et comment ils font aujourd'hui : Antoine ; artifact Claude, tâche planifiée deux fois par semaine, greffe à la main.
3. Accès à de vrais clients : sans objet (outil perso).
4. Preuves existantes : l'artifact tourne, environ 80 ressources rangées.
5. Usage perso, pilote ou abonnement ; multi-comptes : perso ; un compte, colonne de compte posée dès le départ.
6. Web, app installable ou natif : web responsive ; natif plus tard.
7. Échéance et temps disponible : première version utilisable vite ; Antoine y travaille tous les jours.

## Décisions clés
| Date | Phase | Décision | Pourquoi |
| --- | --- | --- | --- |
| 2026-12-21 | 1 | Repo et base séparés de BeMyBrain, importable plus tard | Le contenu de veille n'est pas fiable, il ne va pas dans la base de BeMyBrain |
| 2026-12-22 | 1 | Veille tech seulement | Finance et santé n'alimentent aucun skill ; elles iront dans BeMyBrain |
| 2026-12-22 | 1 | Articles, suggestions de repos, notifications, prospection en V2 | Prouver d'abord la boucle YouTube + GitHub manuel |
| 2026-12-22 | 1 | Vocabulaire : « channel » pour ce qu'on suit, « source » pour ce qu'on repère | Choix d'Antoine ; « trouvaille » écarté |
| 2026-12-22 | 1 | Charte différente de BeMyBrain | Faire tourner les skills de design et d'UX |

## En attente de preuve
| Expérience | Seuil fixé | Qui | Pour quand |
| --- | --- | --- | --- |

## Prochaines actions
- [ ] Phase 4 : qui lit et résume les vidéos (tâche planifiée Claude ou API), quota du connecteur YouTube, stack, modèle de données.
- [ ] Recevoir les skills externes d'Antoine pour les sous-skills UX, web design et front-end.

## Repères
- Repo (créé depuis le kit) : nexxia-studio/in-the-loop
- Stack retenue : à décider en phase 4
- Linear (équipe) : à créer
- Production : —
- Base de données : —
- Artifact d'origine : https://claude.ai/artifact/RKuoecTzEFkqUBp9JzTrGZ
