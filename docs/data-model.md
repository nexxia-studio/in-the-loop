# Modèle de données et reprise de l'artifact

Validé par Antoine le 22/12/2026. Rien n'est encore construit : ce document décrit la cible de la première boucle et de la reprise.

## Tables

Toutes les tables sauf `account` portent `id`, `account_id NOT NULL` et `created_at`. Les clés étrangères incluent `account_id`, et chaque unicité vaut par compte. États et types : `text` + `CHECK`.

| Table | Champs clés | Règle | Arrive avec |
| --- | --- | --- | --- |
| `account` | `auth_user_id`, `email` | Un seul au départ | Tranche 1 |
| `source` | `kind`, `url`, `url_key`, `title`, `state`, `state_reason`, `read_version`, `failure_count`, `queued_at`, `summary`, `reviewed_at` | `url_key` unique : adresse normalisée | Tranche 1 |
| `source_file` | `path`, `size`, `selected`, `truncated`, `duplicate_of`, `content` | Un chemin par source. `content` vide si le fichier est laissé de côté. `duplicate_of` : chemin du fichier identique déjà gardé | Tranche 1 |
| `category`, `source_category` | `name` | Nom unique | Tranche 2 |
| `skill` | `name`, `description`, `status`, `repo_path` | Sans `repo_path` : pas de verdict. `status` : `active` ou `archived` (dossier disparu) | Tranche 2 |
| `skill_version` | `tree_hash`, `commit_sha`, `files` | Unique par skill et empreinte, jamais modifiée | Tranche 2 |
| `batch` | `taken_at`, `expires_at`, `returned_at` | Expire deux heures après la prise | Tranche 2 |
| `batch_source` | `outcome`, `outcome_reason` | Une source n'est que dans un seul lot ouvert à la fois. `outcome` : `accepted`, `refused` ou `expired`, vide si le lot est ouvert | Tranche 2 |
| `batch_skill` | `skill_version_id` | Une version par skill et par lot | Tranche 2 |
| `verdict` | `decision`, `reason_kind`, `reason`, `source_quote`, `skill_quote`, `feedback` | Unique par lot, source et skill. La base refuse un verdict hors du lot | Tranche 2 |
| `proposal` | `status`, `rejection_reason`, `decided_at`, `applied_at` | Une par verdict « à greffer » | Tranche 2 |
| `change` | `position`, `file`, `section`, `current_text`, `proposed_text`, `expected_effect` | Position de 1 à 3. `current_text` vide pour un ajout pur | Tranche 2 |
| `channel` | `platform`, `handle`, `external_id`, `name`, `url`, `priority`, `reading_note`, `active`, `last_checked_at` | Handle unique par plateforme | Module YouTube |

- `kind` d'une source : `repo`, `video` ou `article` (toute autre page). Seuls les repos sont jugés dans la première boucle.
- `url_key` : propriétaire et repo en minuscules, sans `.git` ni barre finale. Le chemin d'un dossier garde ses majuscules, car GitHub les distingue.
- Le module YouTube ajoute `channel_id` et `published_at` à `source`.
- La reprise ajoute `legacy_id` et `legacy` à `channel`, `source` et `skill` : l'identifiant et la fiche d'origine, en lecture seule.

**Plus tard** : `run` arrive avec le module YouTube, pour le quota et les erreurs de chaque passage. `proposal_source` arrive le jour où une proposition peut venir de plusieurs sources.

## États d'une source

| État | Dans le code | Sort de cet état quand |
| --- | --- | --- |
| En réserve | `shelved` | Antoine clique « Faire juger » |
| À choisir | `needs_selection` | Antoine coche les fichiers à garder |
| En attente | `pending` | Un lot la prend |
| Prise | `taken` | Claude répond, ou deux heures passent |
| Jugée | `judged` | Antoine demande à rejuger |
| Écartée | `dismissed` | Antoine la remet en attente. Écartée par Claude, ou retirée par Antoine |
| Illisible | `unreadable` | Antoine réessaie |
| En échec | `failed` | Antoine réessaie, le compteur d'échecs repart à zéro |

## Règles de calcul

- **Version d'un skill** : l'empreinte de son dossier, pas le commit du repo. Modifier un skill ne périme pas les verdicts des autres.
- **Texte d'une source** : figé dès le premier verdict, pour que les extraits cités restent vérifiables.
- **Verdict courant** : celui du dernier lot accepté pour la source. Les anciens restent en base.
- **Compteur d'un skill** : sources dont le verdict courant est « à greffer » et dont la proposition n'est ni greffée ni refusée.
- **Échec** : une réponse refusée ou un lot expiré compte pour un.
- **« À revoir »** : calculé à l'affichage, en cherchant `current_text` dans la dernière version du skill.
- **Alerte des 26 heures** : une source attend depuis plus de 26 heures (`queued_at`) et aucun lot n'a été pris depuis.
- **Mesure du pari** : les 10 premiers repos jugés et relus (`reviewed_at`). Un verdict faux compte même si la source a été rejugée depuis.

## Reprise de l'artifact « Veille Nexxia »

108 fiches comptées le 22/12/2026 : 101 reprises, 4 écartées avec leurs channels, 3 laissées dans l'artifact.

| Fiches | Nombre | Devient |
| --- | --- | --- |
| Channels gardés : Henri · ExplorIA, theyo, Yassine Sdiri | 3 | `channel` |
| Channels Anthony Bourbon et Romain Lanéry, et leurs vidéos | 4 | Non repris |
| Vidéos des channels gardés | 4 | `source`, en réserve |
| Repos GitHub non écartés, Impeccable compris | 44 | `source`, en réserve |
| Repos GitHub écartés | 12 | `source`, écartée avec sa raison |
| Autres pages (sites, annuaires, artifacts) | 13 | `source` de type `article` : 10 en réserve, 3 écartées |
| Idées citées dans une vidéo reprise | 9 | Rattachées à la fiche d'origine de cette vidéo |
| `guide-wifi`, `metricool`, `methode-video-par-jour` | 3 | Restent dans l'artifact : pas d'adresse, hors périmètre |
| Skills | 16 | `skill`, dont 6 avec un chemin dans `nexxia-skills` |

**En réserve** : la source est visible, mais rien ne part chez Claude tant qu'Antoine ne clique pas « Faire juger ».

### Cas réglés à la main

- `canvas-design` et `skill-creator` ont la même adresse, `anthropics/skills`. Chacun prend celle de son dossier (`skills/canvas-design`, `skills/skill-creator`).
- `impeccable` n'a pas d'adresse. Il prend `pbakaus/impeccable`, à confirmer par Antoine avant l'import.
- Les six skills lisibles portent leurs anciens noms en identifiant (`cadrage`, `saas-factory`). Le lien se fait par le chemin.

### Ce qui change de forme

- **Catégories** : Skills IA, Création de SaaS, Création de site web, Bonnes pratiques, SEO / GEO, Claude personnel. Contenu, prospection, e-commerce et formation restent dans la fiche d'origine.
- **Statuts** : « écarté » devient un état. « Retenu », « adopté » et « à tester » restent dans la fiche d'origine.
- **Avis de l'ancienne veille** : affichés comme tels, jamais convertis en verdicts.
- **Notes d'Antoine** : aucune des 81 ressources n'en contient le 22/12/2026. L'import reprend celles qui seraient ajoutées.

### Bascule

1. L'import se fait avec le module YouTube : la première boucle n'en a pas besoin.
2. Exporter les quatre collections dans un fichier daté, gardé hors du repo.
3. Lancer l'import à blanc. Il affiche les comptes et s'arrête sur toute valeur inconnue.
4. Importer sur une branche Neon de test, puis en production.
5. Le jour de la bascule, arrêter la tâche « Veille skills YouTube (v2) » et relancer l'import une dernière fois.
6. L'artifact reste en ligne comme sauvegarde.

**Relancer sans dégât.** L'import retrouve une source par son adresse, un channel par son handle, un skill par son chemin ou son identifiant d'origine. Il crée ce qui manque et met à jour la fiche d'origine. Il ne touche jamais à un état, un verdict ou une proposition de l'app.

**Contrôle.** Chaque fiche finit créée, rattachée ou non reprise avec sa raison. Le total égale celui de l'export.
