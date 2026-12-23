# Plan — Ajouter un repo et voir ce qui a été lu

**Spec** : `spec.md` · **Branche** : `feat/add-repo` · **Créé le** : 2026-12-22

Écrit sans voir le code du socle, qui n'est que sur le Mac d'Antoine. La tâche 0 le compare à la réalité avant tout code.

## Avant de commencer
- Le socle est fusionné, ses neuf tâches faites.
- Aucune autre PR avec une migration n'est ouverte (ADR-005).
- Antoine crée un jeton GitHub à portée fine : accès aux repos publics, aucune permission ajoutée, expiration à un an. Il le met dans `.env.local` sous `GITHUB_READ_TOKEN`, et ajoute le nom à `.env.example`.

## Dépendances
Aucune nouvelle. GitHub se lit avec `fetch` : trois appels ne justifient pas une bibliothèque. `react-hook-form` n'est pas ajouté pour un seul champ : `useActionState` et `zod` suffisent.

## Tâches
- [ ] **0. Comparer ce plan au code du socle**
  - Aucun code. Remplir la colonne « Constaté » ci-dessous et corriger les chemins du plan. Commit de documentation.
  - Fini quand : chaque ligne a sa réponse. Un écart qui change une tâche est signalé à Antoine avant de continuer.

  | Supposé | D'où ça vient | Constaté |
  | --- | --- | --- |
  | `requireAccount()` rend le compte, et refuse toute autre session | Plan du socle, tâche 6 | |
  | `src/db/client.ts` n'est importable que depuis `src/db/` et les tests d'intégration | Compte rendu du 22/12 | |
  | `pnpm test:integration` lance les tests sur la branche `test` | Compte rendu du 22/12 | |
  | `src/components/ui/button.tsx` et `input.tsx`, écrits à la main | Compte rendu du 22/12 | |
  | `src/env.ts` valide les variables au démarrage | Plan du socle, tâches 3 et 6 | |
  | `Dock.tsx`, `EmptyState.tsx`, `src/app/(app)/page.tsx` | Plan du socle, tâche 8 | |
  | Le test de structure lit toutes les tables, sans liste à tenir | Plan du socle, tâche 5 | |
  | La façon dont un test e2e se connecte | Plan du socle, tâche 7 | |
  | La région Vercel est Francfort (`fra1`) et non celle par défaut, aux États-Unis | Vérifié dans la doc Vercel, absent du plan du socle | |

- [ ] **1. Lire une adresse GitHub**
  - Fichiers : `src/github/parse-address.ts`
  - Test à écrire d'abord : `src/github/parse-address.test.ts` — « donne la même clé quelle que soit l'écriture de l'adresse », « garde les majuscules du dossier », « prend le dossier d'un fichier », « refuse une autre adresse que github.com »
  - Rend `{ owner, repo, ref, path, url, urlKey }` ou une erreur. Fonction pure, sans réseau. `urlKey` = `auteur/repo` en minuscules, puis le dossier.
  - Cas à couvrir : `.git`, barre finale, `www.`, sans protocole, espaces autour, `?tab=readme`, `#ancre`, accents encodés, `github.com.exemple.fr`, `..` dans le chemin, pages qui ne sont pas des repos (`/topics/x`, `/orgs/x`).
  - Fini quand : A1 et A1 bis tenus côté fonction.

- [ ] **2. Créer `source` et `source_file`** [security]
  - Fichiers : `src/db/schema.ts`, `drizzle/[…].sql` (généré, relu), `tests/factories/source.ts`
  - Test à écrire d'abord : `tests/integration/source-schema.test.ts` — « refuse deux sources de même clé pour un compte », « l'accepte pour deux comptes », « refuse un fichier rattaché à la source d'un autre compte », « refuse un état inconnu »
  - `source` : `UNIQUE (account_id, id)`, `UNIQUE (account_id, url_key)`, index `(account_id, state)`, `CHECK` sur `kind` et sur les huit états. `source_file` : clé composée vers `source`, `UNIQUE (account_id, source_id, path)`.
  - Fini quand : migration appliquée sur `test`, `drizzle-kit check` sans erreur, test de structure vert.

- [ ] **3. Lister et lire les fichiers d'un repo** [security]
  - Fichiers : `src/github/client.ts`, `src/github/read-repo.ts`, `src/env.ts`
  - Test à écrire d'abord : `src/github/read-repo.test.ts`, avec un `fetch` simulé — « ne garde qu'un exemplaire de fichiers identiques », « demande un choix au-delà de 100 000 caractères sans rien télécharger », « coupe le README à 20 000 caractères », « traduit chaque erreur de GitHub en un code »
  - Appels, tous vers `https://api.github.com` :
    1. `GET /repos/{o}/{r}/commits/{ref ou HEAD}` : la version lue ;
    2. `GET /repos/{o}/{r}/git/trees/{version}?recursive=1` : chemins, tailles, empreintes. `truncated: true` donne `tree_too_large` ([limite : 100 000 entrées ou 7 Mo](https://docs.github.com/en/rest/git/trees)) ;
    3. `GET /repos/{o}/{r}/contents/{chemin}?ref={version}`, format brut, pour chaque fichier gardé, cinq à la fois.
  - Fichiers retenus : README du dossier visé, et `SKILL.md` en dessous. Liens symboliques et sous-modules ignorés. Deux fichiers de même empreinte : on garde le chemin le plus court.
  - Avant lecture, la taille est en octets, jamais inférieure au nombre de caractères : la limite ne peut pas être dépassée par surprise. Après lecture, `size` devient le nombre de caractères. Le README compte pour 20 000 au plus.
  - Le caractère nul est retiré : Postgres le refuse dans un `text`.
  - Une redirection n'est suivie que vers `api.github.com`. Délai de 10 s par appel. Aucun journal ne contient la clé ni le texte lu.
  - Fini quand : A4, A5, A5 ter et D3 tenus côté lecture.

- [ ] **4. Enregistrer et relire les sources** [security]
  - Fichiers : `src/db/sources.ts`
  - Test à écrire d'abord : `tests/integration/sources.test.ts` — « deux ajouts simultanés donnent une seule source », « un autre compte ne lit, ne modifie et ne supprime rien », « un choix de fichiers hors de la source est refusé », « un nouvel essai réussi remplace la liste des fichiers »
  - Fonctions : `createSource`, `findSourceByKey`, `listSources`, `getSource`, `saveSelection`, `replaceReading`. Chacune reçoit le compte en premier argument. Source et fichiers s'écrivent dans une seule transaction.
  - `saveSelection` n'agit que sur l'état `needs_selection`, `replaceReading` que sur `unreadable` : l'état attendu est dans la condition de mise à jour.
  - `queued_at` est posé à chaque passage à « en attente ».
  - Fini quand : A3 et D1 tenus côté base.

- [ ] **5. Écrire les trois actions** [security]
  - Fichiers : `src/app/(app)/actions.ts`, `src/app/(app)/sources/[id]/actions.ts`
  - Test à écrire d'abord : `src/app/(app)/actions.test.ts` — « refuse sans session avant tout appel à GitHub », « rend l'erreur du champ et garde la saisie », « recalcule la limite côté serveur »
  - `addSource`, `selectFiles`, `retrySource`. Chacune relit la session, valide par `zod`, puis passe par `src/db/`.
  - `addSource` cherche la clé avant d'appeler GitHub. Si l'unicité échoue à l'écriture, elle ouvre la source existante.
  - `maxDuration = 60` sur les deux pages.
  - Fini quand : A3, A4 et A5 bis tenus de bout en bout, sans écran.

- [ ] **6. Écrire l'écran Sources**
  - Fichiers : `src/app/(app)/page.tsx`, `loading.tsx`, `error.tsx`, `src/components/AddSourceForm.tsx`, `src/components/SourceCard.tsx`, `src/lib/source-text.ts`
  - Test à écrire d'abord : `src/components/SourceCard.test.tsx` — « écrit l'état en toutes lettres », « affiche un titre contenant du HTML tel quel » ; `src/components/AddSourceForm.test.tsx` — « place le focus sur le champ en erreur »
  - Fini quand : les textes de la spec sont dans `source-text.ts`, une seule fois. Captures à 390 px et 1 440 px pour chaque état.

- [ ] **7. Écrire l'écran Source**
  - Fichiers : `src/app/(app)/sources/[id]/page.tsx`, `loading.tsx`, `not-found.tsx`, `src/components/FileList.tsx`, `src/components/FilePicker.tsx`
  - Test à écrire d'abord : `src/components/FilePicker.test.tsx` — « bloque au-delà de la limite et dit de combien », « désactive un fichier trop long à lui seul »
  - La liste à cocher utilise de vraies cases dans un `fieldset`. Le compteur est annoncé (`aria-live="polite"`). Les liens vers GitHub sont construits par l'app, jamais repris d'un texte lu.
  - Fini quand : A5 bis, A6 et D2 tenus. Parcours entier au clavier.

- [ ] **8. Jouer le parcours dans un navigateur**
  - Fichiers : `e2e/add-repo.spec.ts`
  - Test : scénarios 1, 2, 4 et 5, avec un faux GitHub local. Le scénario 3, sur le vrai repo, est laissé à `/qa` : un test automatique ne doit pas dépendre d'un repo tiers.
  - L'adresse du faux GitHub passe par une variable `GITHUB_API_URL`, refusée au démarrage en production.
  - Fini quand : test vert, suite complète verte.

## Mise en ligne, par Antoine
1. Poser `GITHUB_READ_TOKEN` dans Vercel, production et previews.
2. Appliquer la migration en production, puis fusionner (ADR-005).
3. Noter l'expiration du jeton dans son agenda.

## Relecture
- Tâche 1 seule. Tâches 2 à 5 une par une, puis `security-auditor`. Bloc final : tâches 6 à 8.

## Corrections QA
<!-- Alimenté par /qa. Même format que les tâches. -->

## Terminé
<!-- scribe déplace ici les tâches cochées avec la date. -->
