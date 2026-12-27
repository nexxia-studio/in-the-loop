# Parcours SaaS — In the Loop

Dernière mise à jour : 2026-12-27

## En deux lignes
Veille tech automatique qui transforme vidéos et repos en améliorations des skills Claude d'Antoine. Socle en ligne sur loop.nexxia.pro, dernières vérifications en cours.

## Phases

| Phase | Statut | Document | Note |
| --- | --- | --- | --- |
| 1. Cadrage | fait | PRODUCT.md, docs/glossary.md | Validé par Antoine le 22/12 |
| 2. Validation (bloquante) | reportée : outil perso | docs/customer.md, docs/experiments.md, docs/offer.md | À reprendre si le produit est vendu |
| 3. Marque | reportée : outil perso | docs/positioning.md | Nom de travail « In the Loop », non vérifié (domaine, marques) |
| 4. Architecture (bloquante) | fait | docs/architecture.md, docs/data-model.md, docs/decisions/ | Choix d'Antoine le 22/12, validés à la fusion de la PR |
| 5. Juridique | reportée : outil perso | docs/legal.md | |
| 6. Design | fait | DESIGN.md, .claude/skills/ | Charte et sous-skills `nexxia-ux`, `nexxia-web-design`, `nexxia-front-end` validés par Antoine le 22/12 |
| 7. Socle | en cours | docs/features/foundation/ | En ligne depuis le 26/12 (PR 12). Restent deux vérifications de l'étape 7 de `go-live.md` : connexion après une nuit, limite des POST sur le domaine |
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
| 2026-12-22 | 4 | Une tâche planifiée Claude lit et juge, sans connecteur (ADR-001) | Aucun coût en plus de l'abonnement |
| 2026-12-22 | 4 | Next.js, Drizzle, Neon, Vercel (ADR-002) | Limite Supabase atteinte, même socle que BeMyBrain |
| 2026-12-22 | 4 | Détection par l'API YouTube officielle (ADR-003) | Garder les 10 requêtes pour lire |
| 2026-12-22 | 4 | Skills lus sur GitHub, jamais modifiés par l'app (ADR-004) | Rien n'est greffé sans Antoine |
| 2026-12-22 | 8 | Un repo ajouté est comparé aux six skills, sans choix à l'ajout | Choix d'Antoine ; spec dans `docs/features/repo-to-proposal/` |
| 2026-12-22 | 4 | Modèle de données en 14 tables, import de l'artifact relançable | Détail dans `docs/data-model.md` |
| 2026-12-22 | 4 | Les 44 repos repris de l'artifact restent en réserve | Rien ne part chez Claude sans un clic d'Antoine |
| 2026-12-22 | 6 | Charte « le branchement » : fond vert uni, verre crème pour ce qui est à greffer, pêche réservé à « à greffer » | Choix d'Antoine ; le tri se voit avant de lire |
| 2026-12-22 | 6 | La charte s'écrit avant les sous-skills de design | Les sous-skills partent des règles de la charte |
| 2026-12-22 | 6 | Les sous-skills de design vivent d'abord dans ce repo | Les essayer sur de vrais écrans avant de les étendre aux autres projets |
| 2026-12-22 | 7 | Migrations en production lancées par Antoine (ADR-005) | Neon gratuit ne protège pas la branche de production |
| 2026-12-22 | 7 | Une seule branche de test pour les tests et les previews (ADR-005) | Une branche par preview copierait les données de production |
| 2026-12-22 | 7 | Connexion par e-mail et mot de passe, inscription fermée (ADR-006) | Neon sait fermer l'inscription dans ce mode |
| 2026-12-23 | 7 | Production sur loop.nexxia.pro (ADR-007) | Domaine déjà possédé ; un seul enregistrement DNS à ajouter |
| 2026-12-24 | 7 | Adresse de connexion secrète en production, limite des POST au pare-feu (ADR-008) | Un tiers qui connaît l'adresse pourrait bloquer la connexion d'Antoine |

## En attente de preuve
| Expérience | Seuil fixé | Qui | Pour quand |
| --- | --- | --- | --- |
| La veille améliore les skills | Sur 10 repos jugés et relus : 2 propositions greffées, 7 repos sans verdict faux | Antoine | Après la tranche 3 de la première boucle |

## Prochaines actions
- [x] Socle : créer la branche Neon `test`, puis exécuter `docs/features/foundation/plan.md` sur le Mac d'Antoine (PR 12, fusionnée le 26/12).
- [ ] Socle : finir l'étape 7 de `docs/features/foundation/go-live.md` (connexion après une nuit, limite des POST sur loop.nexxia.pro). La phase 7 passe alors à « fait ».
- [ ] Relire les trois tranches de la première boucle : `docs/features/add-repo/`, `judge-source/`, `apply-proposal/`.
- [ ] Avant l'import : confirmer que l'Impeccable du kit est bien `pbakaus/impeccable`.
- [x] Choisir le repo attaché à la tâche Claude : un petit repo dédié (Antoine, 23/12).
- [ ] À la mise en ligne de la tranche 2 : créer ce repo, `in-the-loop-task`.
- [ ] Quand la boucle tourne : mettre à jour `project-lead` dans `nexxia-skills`, qui décrit encore l'ancien circuit.
- [ ] Après les quatre écrans : corriger les trois sous-skills de design selon l'essai, puis les copier dans `nexxia-skills`.
- [x] Phase 7 : adapter à Neon et Drizzle ce que le kit écrivait encore pour Supabase (fait le 22/12).
- [x] Phase 7 : trancher les migrations en production, la base des previews et la connexion (ADR-005 et ADR-006, 22/12).
- [x] Phase 7 : créer le projet Neon (Francfort), sa branche de test et le projet Vercel (fait le 24/12).
- [x] Phase 7 : poser les garde-fous que les règles supposent (rôle limité, import de la base interdit hors `src/db/`, test de structure, test à deux comptes). Livrés avec la PR 12.
- [ ] Phase 7 : Antoine crée la clé Google pour l'API YouTube.
- [x] Créer l'équipe Linear « In the Loop » et y reporter les décisions (fait le 23/12).

## Repères
- Repo (créé depuis le kit) : nexxia-studio/in-the-loop
- Stack retenue : Next.js, Drizzle, Neon, Vercel
- Linear (équipe) : https://linear.app/nexxia-studio/team/LOOP (mise en ligne : LOOP-9)
- Production : https://loop.nexxia.pro, en ligne depuis le 26/12 (`docs/features/foundation/go-live.md`)
- Base de données : Neon, projet `in-the-loop` (Francfort)
- Artifact d'origine : https://claude.ai/artifact/RKuoecTzEFkqUBp9JzTrGZ
