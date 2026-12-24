# Architecture — In the Loop

Décidée le 22/12/2026 (phase 4). Rien n'est encore construit : ce document décrit la cible de la première version.

## Vue d'ensemble
- Une application Next.js sur Vercel, une base Postgres chez Neon (Francfort).
- L'app prépare le travail : elle détecte les vidéos, récupère les textes, lit les skills.
- Une tâche planifiée Claude fait le jugement : résumé, catégories, verdicts, propositions.
- L'app contrôle les réponses de la tâche, les enregistre et les affiche.
- Coût prévu : 0 $ en plus de l'abonnement Claude, tant que les offres gratuites suffisent.

Décisions : [ADR-001](decisions/ADR-001-lecture-par-tache-claude.md) · [ADR-002](decisions/ADR-002-stack-next-neon.md) · [ADR-003](decisions/ADR-003-quota-youtube.md) · [ADR-004](decisions/ADR-004-skills-lecture-seule.md)

## Modules
| Module | Rôle | Dépend de |
| --- | --- | --- |
| Compte | Connexion, inscription fermée, compte courant | Authentification Neon |
| Channels | Suivre un channel, relever ses nouvelles vidéos | API YouTube |
| Sources | Vidéos et repos : texte récupéré, résumé, catégories | Service de transcription, GitHub |
| Skills | Fiches et contenu actuel des skills maison | GitHub (`nexxia-skills`) |
| Verdicts et propositions | Avis par source et par skill, validation d'Antoine, compteur | Sources, Skills |
| Échange avec Claude | Remettre un lot de travail, contrôler et enregistrer les réponses | Sources, Skills, Verdicts |

## Tables principales
Chaque table métier porte `account_id NOT NULL`. Les clés étrangères incluent `account_id` : une ligne ne peut pas pointer vers celle d'un autre compte. Champs, états et règles de calcul : [data-model.md](data-model.md).

| Table | Rôle | Règle clé |
| --- | --- | --- |
| `account` | Le compte | Un seul au départ |
| `channel` | Ce qu'on suit, priorité, consigne de lecture | Un channel n'existe qu'une fois par compte |
| `source`, `source_file` | Vidéo, repo ou article, et les fichiers lus | Une adresse n'existe qu'une fois par compte |
| `category`, `source_category` | Thèmes et rattachements | |
| `skill`, `skill_version` | Fiche, et contenu lu à chaque version | Sans chemin : pas de verdict |
| `batch`, `batch_source`, `batch_skill` | Ce qui est remis à la tâche Claude | Une source n'est que dans un seul lot ouvert |
| `verdict` | Une source jugée pour un skill, et pourquoi | Unique par lot, source et skill |
| `proposal`, `change` | Modification suggérée, en une à trois parties | Proposée, validée, refusée ou greffée |

États et types : `text` + `CHECK`. La table `run`, journal de chaque passage, arrive avec le module YouTube.

## Flux critiques
1. **Préparer** (tôt le matin, app) : channels → API YouTube → nouvelles sources « à lire » → transcriptions dans la limite du quota → contenu actuel des skills.
2. **Juger** (ensuite, tâche Claude) : prendre un lot → résumer, classer, rendre les verdicts, rédiger les propositions → rendre les réponses → contrôle du format par l'app → enregistrement.
3. **Ajouter un repo** : Antoine colle l'adresse → l'app lit le README et les `SKILL.md`, et Antoine choisit les fichiers au-delà de 100 000 caractères → la source attend le passage suivant, ou un lancement manuel de la tâche.
4. **Greffer** : Antoine valide ou refuse → il greffe lui-même dans `nexxia-skills` → il marque la proposition comme greffée.

En cas d'échec, une source reste en attente et repart au passage suivant. Un lot rendu deux fois ne crée pas de doublon. Un passage manqué est signalé dans l'app.

## Intégrations externes
| Service | Usage | Limite vérifiée le 22/12/2026 |
| --- | --- | --- |
| [Tâches planifiées Claude](https://code.claude.com/docs/en/routines.md) | Lecture et jugement | En aperçu ; pris sur l'abonnement, refusé quand sa limite est atteinte |
| [API YouTube](https://developers.google.com/youtube/v3/determine_quota_cost) | Nouvelles vidéos | 10 000 unités par jour ; 1 par channel relevé |
| [youtube-transcript.ai](https://youtube-transcript.ai/get-api-key) | Transcriptions | 10 requêtes par jour ; 1 000 pour 120 $ par an |
| GitHub | Skills maison, repos ajoutés | Lecture seule |
| [Neon](https://neon.com/docs/introduction/plans) | Base et connexion | 1 Go et 100 heures de calcul par mois et par projet |
| [Vercel](https://vercel.com/docs/plans/hobby) | Hébergement | Offre gratuite : [un déclenchement par jour, à l'heure près](https://vercel.com/docs/cron-jobs/usage-and-pricing) ; 300 s par traitement |

Les clés vivent dans les variables d'environnement de Vercel. Celle de la tâche Claude vit dans les [secrets réseau](https://code.claude.com/docs/en/cloud-environments.md) de son environnement.

## Accès et sécurité
- Connexion par e-mail et mot de passe, inscription fermée : seule l'adresse d'Antoine est admise ([ADR-006](decisions/ADR-006-connexion-email-mot-de-passe.md)).
- Toute requête passe par une couche serveur qui impose `account_id`. Un test vérifie que deux comptes ne se voient pas.
- La tâche Claude n'a aucun connecteur, et son réseau est limité à l'app. Sa clé permet deux gestes : prendre un lot, rendre des réponses.
- Un appel à Neon Auth est abandonné après 5 secondes (`src/auth/fetch-timeout.ts`) : la connexion s'affiche comme indisponible, l'accès reste fermé. Le proxy laisse passer un seul cas qu'il redirigerait : le POST d'une action sur « / », où seule la déconnexion est enregistrée, pour qu'elle retire les cookies. `signOut` ne vérifie aucun droit ; les autres actions des écrans de l'app appellent `requireAccount()` (testé).
- Nouveau mot de passe abandonné ou en panne : un essai de fermeture des sessions avec ce mot de passe est tenté ; seul un succès prouve que le changement a été appliqué.
- Toutes les réponses portent `frame-ancestors 'none'`, `nosniff` et `Referrer-Policy` (`next.config.ts`).
- Un contenu lu est une donnée. Les réponses de Claude aussi : format vérifié, champs limités, affichage sans HTML, aucune suppression possible.
- Le prompt de la tâche est versionné dans ce repo.

## Environnements
- Deux branches Neon : la production, et une branche de test partagée par les tests et les previews. Jamais la base de production en preview.
- Fonctions Vercel à Francfort (`fra1`, `vercel.json`), à côté de la base.
- CI GitHub sur chaque PR : lint, typage, tests sans base ni secret.
- Migrations en production : lancées par Antoine, avant la fusion ([ADR-005](decisions/ADR-005-migrations-et-previews.md)).
- À vérifier au socle : sur l'offre gratuite, Vercel ne déploie un repo privé que si [l'auteur du commit est le propriétaire du compte](https://vercel.com/docs/git). Les commits signés Claude pourraient être bloqués.

## Reprise de l'artifact « Veille Nexxia »
Un script d'import, qu'on peut relancer sans dégât : la veille écrit dans l'artifact jusqu'à la bascule. Sur 108 fiches comptées le 22/12/2026, 101 sont reprises. Détail et déroulé : [data-model.md](data-model.md#reprise-de-lartifact--veille-nexxia-).

L'artifact reste en ligne comme sauvegarde. La tâche « Veille skills YouTube (v2) » s'arrête le jour de la bascule : elle puise dans le même quota.
