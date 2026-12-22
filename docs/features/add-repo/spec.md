# Spec — Ajouter un repo et voir ce qui a été lu

**Créée le** : 2026-12-22 · **Statut** : brouillon, à valider par Antoine · **Plan** : `plan.md`

Première tranche de [la boucle](../repo-to-proposal/spec.md). Les critères A1 à A6 et D1 à D3 y sont écrits et validés : cette page les précise, elle ne les remplace pas.

## Objectif
Antoine colle l'adresse d'un repo depuis son téléphone, et voit exactement ce que Claude recevra.

## Hors périmètre
- Verdicts, catégories, résumés, lecture des skills (tranche 2).
- Suppression d'une source, filtres, recherche.
- Affichage du texte des fichiers dans l'app : la fiche renvoie vers GitHub, à la version lue.
- Mise en page à deux colonnes au-delà de 1 024 px : `provisoire` dans la charte, elle attend les quatre écrans.

## Critères d'acceptation

### Adresses
- [ ] **A1.** Sont acceptées : `github.com/x/y`, avec ou sans `https://` et `www.`, et l'adresse d'un dossier (`/tree/<branche>/<dossier>`). L'adresse d'un fichier (`/blob/…`) vaut pour son dossier ; à la racine, elle vaut pour le repo.
- [ ] **A1 bis.** Toute autre adresse affiche une erreur sous le champ, garde la saisie et ne crée rien.
- [ ] **A2.** L'ajout ne demande aucun skill.
- [ ] **A3.** Une adresse déjà connue ouvre la source existante, avec le message « Cette source existe déjà ». Deux ajouts simultanés n'en créent qu'une.

### Lecture
- [ ] **A4.** Repo introuvable ou privé, dossier absent, rien à lire, repo trop grand pour être listé, GitHub en panne ou limite atteinte : la source est « illisible », avec sa raison et « Réessayer ».
- [ ] **A5.** Sont lus : le README de l'adresse donnée, et tous les `SKILL.md` en dessous. Le README est coupé à 20 000 caractères.
- [ ] **A5 bis.** Au-delà de 100 000 caractères, la source est « à choisir ». Antoine coche des fichiers ; il ne peut pas valider zéro fichier ni dépasser la limite.
- [ ] **A5 ter.** Un fichier identique à un autre n'est ni lu ni proposé. La fiche indique combien de copies ont été ignorées.
- [ ] **A6.** La fiche montre les fichiers lus, ceux laissés de côté, la coupure du README et la version lue. Les fichiers choisis après coup sont lus à cette même version.

### Sécurité
- [ ] **D1.** Un compte ne voit et ne modifie rien d'un autre compte, y compris en devinant l'adresse d'une fiche : la réponse est « introuvable ».
- [ ] **D2.** Un titre ou un chemin contenant du HTML s'affiche tel quel. Aucune image distante n'est chargée.
- [ ] **D3.** La clé GitHub n'a aucune permission ajoutée. Le code n'appelle GitHub qu'en lecture, et seulement `api.github.com`.

## Scénarios utilisateur (joués par /qa)
À 390 px, sur la branche de test. GitHub est réel, sauf pour le scénario 4.

1. **Ajouter.** Antoine colle l'adresse d'un petit repo public, touche « Ajouter », et arrive sur la fiche : fichiers lus, version, « En attente du prochain passage ». Le retour arrière montre la source en haut de la liste.
2. **Même adresse.** Il colle la même adresse en majuscules avec `.git` et une barre finale : la fiche existante s'ouvre avec le message.
3. **Trop long.** Il ajoute `wondelai/skills`, voit la liste des fichiers avec leur taille, en choisit deux, valide. La fiche montre deux fichiers lus et le nombre laissé de côté.
4. **Illisible, puis réparé.** GitHub simulé en panne : la source est illisible avec la raison. GitHub revient, « Réessayer » la met en attente.
5. **Mauvaise adresse.** Il colle une adresse YouTube : erreur sous le champ, saisie conservée, liste inchangée.

## Données et sécurité
- Tables créées : `source`, `source_file`, selon [data-model.md](../../data-model.md).
- Ajout au modèle : `source_file.duplicate_of`, le chemin du fichier dont celui-ci est la copie. Vide sinon.
- `source` porte dès maintenant les huit états dans son `CHECK` : la tranche 2 n'aura pas à le modifier.
- Une source existe seulement une fois sa lecture terminée, en succès ou en échec. Il n'y a pas d'état « en cours ».
- `state_reason` contient un code (`not_found`, `folder_not_found`, `nothing_to_read`, `tree_too_large`, `file_too_large`, `github_unavailable`, `github_rate_limited`, `github_key_rejected`). La phrase est écrite dans l'app.
- Accès : session d'Antoine. Le compte vient de `requireAccount()`, jamais du formulaire.
- Nouvelle variable : `GITHUB_READ_TOKEN`. Un jeton GitHub à portée fine lit tous les repos publics sans permission ajoutée ([doc](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)). Sans jeton, la limite est de 60 appels par heure et par adresse IP, contre 5 000 avec ([doc](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)).
- Argent / paiement concerné : non.

## UI

Aperçu : [previews/add-repo.png](previews/add-repo.png). Il montre la liste, une erreur, le choix des fichiers et la fiche. Les nombres de fichiers et de copies y sont des exemples.

### Écran « Sources » (`/`)
- **Question** : où en sont les repos que j'ai ajoutés ?
- **Réponse** : la liste, avec l'état de chaque source en toutes lettres.
- **Action** : « Ajouter ».

| Rang | Contenu |
| --- | --- |
| 1 | Titre de l'écran, champ et bouton d'ajout |
| 2 | Carte : titre, état, raison si illisible |
| 3 | Rien de replié dans cette tranche |
| Retiré | Nombre de fichiers, version, étoiles GitHub, date d'ajout |

Ordre : « à choisir », puis « illisible », puis « en attente ». Dans chaque groupe, la plus récente d'abord.

Grand titre : « 1 source à compléter » s'il y a des fichiers à choisir, sinon « 3 sources en attente », sinon « Sources ».

| État | Texte |
| --- | --- |
| Vide | « Aucune source. Colle l'adresse d'un repo GitHub. » |
| Chargement de la liste | Rien avant 300 ms, puis la forme des cartes |
| Lecture en cours après « Ajouter » | Bouton désactivé : « Lecture… ». À 15 s : « Ça prend plus de temps que prévu. » |
| Adresse refusée | « Ce n'est pas l'adresse d'un repo GitHub. Exemple : github.com/auteur/repo » |
| Champ vide | « Colle l'adresse d'un repo GitHub. » |
| La liste ne se charge pas | « Les sources n'ont pas pu être chargées. » et « Réessayer » |
| L'ajout échoue côté app | « La source n'a pas pu être ajoutée. Réessaie. » Saisie conservée |
| Cas limite | Titre sur deux lignes puis coupé ; nom de repo sans espace, coupé sans déborder |

Étiquette du champ, visible pour un lecteur d'écran : « Adresse d'un repo GitHub ».

### Écran « Source » (`/sources/<id>`)
- **Question** : qu'est-ce que Claude va lire ?
- **Réponse** : l'état et la liste des fichiers lus.
- **Action** : selon l'état, « Lire ces fichiers », « Réessayer », ou aucune.

| Rang | Contenu |
| --- | --- |
| 1 | Titre, état et ce qui se passe ensuite |
| 2 | Fichiers lus, avec leur taille et la coupure éventuelle ; ou fichiers à cocher |
| 3 | Fichiers laissés de côté, repliés avec leur nombre ; copies ignorées ; version lue ; lien vers GitHub |
| Retiré | Identifiant, nombre d'échecs, texte des fichiers |

| État | Texte |
| --- | --- |
| En attente | « En attente du prochain passage » |
| À choisir | « Ce repo est trop long pour être lu en entier. Choisis ce que Claude doit lire, 100 000 caractères au plus. » |
| Compteur du choix | « 2 fichiers choisis, 41 300 caractères sur 100 000 » |
| Limite dépassée | « 12 000 caractères de trop. Décoche un fichier. » Bouton « Lire ces fichiers » désactivé |
| Aucun fichier coché | Bouton désactivé, compteur « Aucun fichier choisi » |
| Fichier seul trop long | Case désactivée, « Trop long pour être lu » |
| README coupé | « Coupé à 20 000 caractères » |
| Copies | « 48 copies identiques ignorées » |
| Laissés de côté | « 22 fichiers laissés de côté », replié |
| Version | « Version a060189 du repo », lien vers GitHub |
| Déjà connue | « Cette source existe déjà » |
| Introuvable (page) | « Cette source n'existe pas. » et « Retour aux sources » |

Raisons d'une source illisible, précédées de « Illisible : » :

| Code | Phrase |
| --- | --- |
| `not_found` | « repo introuvable ou privé. Vérifie l'adresse. » |
| `folder_not_found` | « ce dossier n'existe pas dans le repo. » |
| `nothing_to_read` | « ni README ni SKILL.md à cette adresse. » |
| `tree_too_large` | « repo trop grand pour être listé. » |
| `file_too_large` | « aucun fichier assez court pour être lu. » |
| `github_unavailable` | « GitHub ne répond pas. Réessaie plus tard. » |
| `github_rate_limited` | « trop de lectures sur GitHub. Réessaie dans une heure. » |
| `github_key_rejected` | « la clé GitHub de l'app est refusée. Elle a peut-être expiré. » |

GitHub répond de la même façon pour un repo privé et pour un repo inexistant : la phrase ne peut pas trancher.

### Charte
- « À choisir » est en verre crème, sans pêche : la carte demande une décision, mais rien n'est à greffer. La règle du tri le permet, le tableau des verres ne le disait pas.
- « Illisible » reste en verre vert dans la liste. Sur la fiche, la raison est dans le bloc `cream` opaque prévu pour l'attention.
- La case à cocher n'est pas dans la charte : carré `field` à bord `control-border`, plein `cream` une fois cochée. À ajouter à `DESIGN.md` après validation de l'aperçu.
- Composants du socle repris : bouton, champ, barre, état vide.

## Choix faits sans Antoine
| Choix | Pour changer d'avis |
| --- | --- |
| Une adresse de fichier vaut pour son dossier | Une ligne dans la lecture d'adresse |
| La branche n'entre pas dans l'unicité : le même dossier sur deux branches est une seule source | À revoir avec les adresses déjà enregistrées |
| Un repo renommé peut donner deux sources | Idem |
| Pas de suppression : une adresse mal tapée reste « illisible » dans la liste | Ajouter « Retirer », voir la question |
| Titre d'une source avant verdict : `auteur/repo`, ou le nom du dossier | Un champ |

## Questions ouvertes
- [ ] Faut-il pouvoir retirer une source ajoutée par erreur ? — à trancher par Antoine. Recommandation : oui, avec l'état « écartée » qui existe déjà, dans la tranche 2. Aucune donnée supprimée.
