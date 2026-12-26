# Documentation — In the Loop

Index lu par Claude au démarrage (via `@docs/README.md` dans CLAUDE.md). Une ligne par fichier. Mis à jour par l'agent `scribe`.

| Fichier | Contenu | Quand le lire |
| --- | --- | --- |
| `journey.md` | Suivi du parcours de création en dix phases | Début d'une session de cadrage |
| `glossary.md` | Les mots du projet, un seul par chose | Avant une spec, un ticket, un nom de table |
| `handoff.md` | État courant, dernière action, prochaine étape | Début de chaque session |
| `gotchas.md` | Pièges connus : symptôme → cause → parade | Avant de coder, avant de déboguer |
| `architecture.md` | Modules, tables, flux principaux, intégrations | Avant une spec, avant un changement de schéma |
| `data-model.md` | Tables, états, règles de calcul, reprise de l'artifact | Avant une migration, une requête ou l'import |
| `decisions/` | ADR : une décision structurante par fichier | Avant de proposer un choix déjà tranché |
| `decisions/ADR-001-lecture-par-tache-claude.md` | Une tâche planifiée Claude lit et juge les sources | Avant de toucher à la lecture ou aux verdicts |
| `decisions/ADR-002-stack-next-neon.md` | Next.js, Drizzle, Neon, Vercel | Avant tout choix technique |
| `decisions/ADR-003-quota-youtube.md` | Détection par l'API YouTube, quota réservé à la lecture | Avant de toucher aux channels ou aux transcriptions |
| `decisions/ADR-004-skills-lecture-seule.md` | Skills lus sur GitHub, jamais modifiés par l'app | Avant de toucher aux skills ou aux propositions |
| `decisions/ADR-005-migrations-et-previews.md` | Migrations de production à la main, une branche de test partagée | Avant une migration ou un réglage de preview |
| `decisions/ADR-006-connexion-email-mot-de-passe.md` | E-mail et mot de passe, inscription fermée | Avant de toucher à la connexion |
| `decisions/ADR-007-adresse-loop-nexxia-pro.md` | Production sur loop.nexxia.pro | Avant de toucher au domaine ou aux adresses admises |
| `decisions/ADR-008-alias-secret-et-limite-au-pare-feu.md` | Alias de connexion secret, limite des POST au pare-feu | Avant de toucher à la connexion ou au pare-feu |
| `features/foundation/go-live.md` | Mise en ligne du socle, pas à pas | À la tâche 9 du socle |
| `features/<nom>/` | `spec.md`, `plan.md`, `qa-report.md` d'une feature | Pendant la feature |
| `features/_template/` | Modèles de spec et de plan | Au `/feature` |
| `brief.md` | Brief client produit par `/brief-client` (sites vitrine) | Avant la première `/feature` d'un site client |
| `seo/requetes.md` | Requêtes par intention → page cible, concurrent, statut | Avant d'écrire une page, à chaque `/seo-audit` |
| `seo/suivi.md` | 5 prompts IA de référence et relevés mensuels, scores Lighthouse | Une fois par mois |
| `seo/audit-AAAA-MM.md` | Rapports `/seo-audit` | Au trimestre |
| `instructions-projet-claude-ai.md` | Texte à coller dans le Projet claude.ai, pas lu par Claude Code | Une fois, à la mise en place |

## Conventions
- Français, phrases courtes, un fait par ligne. Daté quand ça compte.
- Rien de secret ici : pas de clé, pas d'URL d'admin, pas de donnée personnelle de clients finaux (le brief décrit l'entreprise cliente, jamais ses clients).
- Un fichier qui n'est plus vrai est corrigé ou supprimé, pas laissé « pour l'historique » (git s'en charge).
