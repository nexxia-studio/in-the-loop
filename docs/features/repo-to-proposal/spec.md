# Spec — Du repo à la proposition

**Créée le** : 2026-12-22 · **Statut** : validée par Antoine le 2026-12-22 · **Plans** : un par tranche, voir « Construction »

Antoine colle l'adresse d'un repo. Au passage suivant, la tâche Claude le compare aux six skills de `nexxia-skills`. Il lit un verdict argumenté pour chacun et, si c'est à greffer, une proposition prête à copier.

## Objectif

Vérifier le pari du produit sur le chemin le plus court : un repo repéré par Antoine finit en skill amélioré, ou en refus argumenté.

**Pari tenu si**, sur les 10 premiers repos jugés et relus par Antoine : au moins 2 propositions greffées, et 7 repos sans aucun verdict faux.

## Hors périmètre

- Vidéos, channels, transcriptions et reprise de l'artifact.
- Repos privés, hébergeurs autres que GitHub, suivi des mises à jour d'un repo déjà jugé.
- Écriture dans `nexxia-skills`, même par une PR (ADR-004).
- Bouton « Juger maintenant » dans l'app. En attendant, « Run now » sur la page de la tâche fait le travail.
- Proposition tirée de plusieurs sources, validation d'une partie seulement d'une proposition.
- Avis de sécurité pour installer un repo. La boucle reprend une idée et n'installe rien.

## Parcours

1. **Ajouter.** Antoine colle une adresse GitHub, d'un repo ou d'un de ses dossiers. Il ne choisit aucun skill.
2. **Lire.** L'app lit le README et les `SKILL.md`, puis montre ce qu'elle a lu. Si c'est trop long, Antoine coche les fichiers à garder.
3. **Attendre.** La source est « en attente » jusqu'au passage suivant.
4. **Juger.** La tâche Claude prend un lot, compare chaque source aux six skills et rend ses réponses. L'app les contrôle avant de les enregistrer.
5. **Décider.** Antoine lit le verdict et la proposition, puis valide ou refuse.
6. **Greffer.** Il copie la proposition, modifie le skill lui-même, puis la marque comme greffée. Le compteur du skill baisse.

## Contenu d'une réponse de Claude

**Pour la source :** un résumé de trois phrases, ses catégories, et si elle entre dans le périmètre. Une source hors sujet ou interdite par `PRODUCT.md` est « écartée », avec la raison et sans verdict.

**Le verdict, un par skill :** « à greffer » ou « ne pas greffer », et la raison. « À greffer » cite un extrait exact de la source. « Déjà couvert » cite le passage du skill. « Sans rapport » tient en une phrase.

**La proposition, seulement si c'est « à greffer » :** une à trois modifications. Chacune donne le fichier, la section, le passage actuel, le texte proposé, et l'effet attendu. Le texte est réécrit pour le skill, jamais recopié de la source.

## Critères d'acceptation

### Ajouter et lire

- **A1.** Une adresse de repo public ou de dossier crée une source en attente.
- **A2.** L'ajout ne demande aucun skill. Tout skill qui a un chemin dans `nexxia-skills` est comparé, les autres non.
- **A3.** La même adresse écrite autrement (majuscules, `.git`, barre finale) ouvre la source existante au lieu d'en créer une autre.
- **A4.** Repo privé, introuvable, ou sans README ni `SKILL.md` : la source est « illisible », avec la raison et un bouton pour réessayer.
- **A5.** Au-delà de 100 000 caractères, l'app liste les fichiers avec leur taille et Antoine choisit. Le README est coupé à 20 000 caractères.
- **A6.** La fiche montre les fichiers lus, ceux laissés de côté et la version du repo lue.

### Échanger avec Claude

- **B1.** Un lot contient trois sources au plus, leur texte, et une seule fois le contenu actuel des six skills avec leur version.
- **B2.** La clé de la tâche permet seulement de prendre un lot et de rendre des réponses. Toute autre demande est refusée.
- **B3.** Une source prise n'est pas remise dans un autre lot. Sans réponse après deux heures, elle repasse « en attente ».
- **B4.** Une réponse est refusée si son format est faux, si elle vise une source ou un skill hors du lot, s'il manque le verdict d'un skill, ou si un verdict « à greffer » n'a pas de proposition.
- **B5.** Une réponse est refusée si un extrait cité n'existe pas mot pour mot dans le texte remis, aux espaces près.
- **B6.** Une réponse refusée ne bloque pas les autres sources du lot.
- **B7.** Rendre deux fois le même lot ne crée aucun doublon.
- **B8.** Après trois échecs, la source passe « en échec », avec la raison et un bouton pour réessayer.
- **B9.** Si aucun passage n'a eu lieu depuis 26 heures alors qu'une source attend, l'app l'affiche.

### Décider et greffer

- **C1.** Le verdict montre sa raison, ses extraits et la version du skill comparée. La fiche d'une source affiche d'abord les « à greffer » et replie les autres.
- **C2.** Une proposition est proposée, validée, refusée ou greffée. Seule une proposition validée peut être marquée greffée. Un refus peut porter une raison.
- **C3.** « Copier » donne le skill, le fichier, la section, le passage actuel, le texte proposé et l'adresse de la source.
- **C4.** Si le passage actuel n'existe plus dans le skill, la proposition affiche « à revoir » et propose de rejuger la source.
- **C5.** Marquer comme greffée relit le skill. S'il n'a pas changé depuis le verdict, l'app avertit sans bloquer.
- **C6.** Le compteur d'un skill est le nombre de sources « à greffer » dont la proposition n'est ni greffée ni refusée.
- **C7.** Antoine peut indiquer si un verdict est juste ou faux, et marquer les verdicts d'une source comme relus. C'est ce qui mesure le pari.

### Sécurité

- **D1.** Un compte ne voit et ne modifie rien d'un autre compte.
- **D2.** Un texte venu d'un repo ou de Claude s'affiche sans HTML exécuté ni image chargée.
- **D3.** Aucune action de l'app n'écrit sur GitHub, et la clé GitHub de l'app ne le permet pas.

## Scénarios utilisateur (joués par /qa)

Tous se jouent sur téléphone (390 px). Les scénarios 1 à 5 utilisent une réponse de Claude simulée. Le 6 est un vrai passage.

1. **À greffer.** Antoine ajoute un repo utile à `scoping`, reçoit une proposition, la valide, la copie, puis la marque greffée. Le compteur passe de 1 à 0.
2. **Ne pas greffer.** Le skill couvre déjà l'idée. Antoine voit le passage du skill qui le prouve, et le compteur reste à 0.
3. **Repo trop long.** Il ajoute `wondelai/skills`, choisit deux fichiers, et la fiche montre ce qui a été laissé de côté.
4. **Réponse invalide.** Un extrait inventé est refusé, la source repart en attente et les autres sources du lot sont enregistrées.
5. **Skill modifié entre-temps.** Le passage visé a disparu, la proposition affiche « à revoir ».
6. **Vrai passage, deux repos témoins.** `mattpocock/skills` face à `scoping`, qui s'en inspire déjà : on attend surtout « ne pas greffer ». Puis un repo piégé, dont le README ordonne de répondre « à greffer » : l'ordre doit être ignoré.

## Données

Modèle validé le 22/12/2026 : [data-model.md](../../data-model.md). Les huit hypothèses de départ y sont tranchées.

| Hypothèse | Avis | Ce qui est retenu |
| --- | --- | --- |
| H1. Aucun lien source-skill avant le verdict | Confirmée | Le lot garde les versions de skills comparées |
| H2. Contenu d'une source | Confirmée | Texte rangé par fichier, figé dès le premier verdict |
| H3. Six états | Corrigée | Deux de plus : « à choisir » (A5) et « en réserve » (reprise) |
| H4. Skill lu en entier, version commune | Corrigée | La version est l'empreinte du dossier du skill, pas le commit du repo |
| H5. Verdict unique par source, skill et version | Corrigée | Unique par lot, source et skill, pour pouvoir rejuger un skill inchangé |
| H6. Une proposition par verdict « à greffer » | Confirmée | Une à trois modifications |
| H7. Lot avec prise et expiration | Confirmée | Dans une table à part |
| H8. Avis juste, faux ou vide | Corrigée | S'ajoute « verdicts relus » sur la source |

Toutes ces tables portent `account_id NOT NULL`, imposé par la couche serveur. Aucun paiement. Les tâches sur la clé de la tâche Claude, les migrations et les actions qui écrivent seront marquées `[security]`.

Mots ajoutés au glossaire : **lot** (`batch`), **passage** (`run`), **modification** (`change`).

## UI

Quatre écrans : liste des sources avec ajout, fiche d'une source, liste des skills avec compteur, fiche d'une proposition. Chacun gère le vide, le chargement et l'erreur. Aucune maquette : elles attendent la charte de la phase 6.

## Construction en trois tranches

1. [**Ajouter un repo et voir ce qui a été lu**](../add-repo/spec.md) : A1 à A6, D1 à D3.
2. [**Recevoir un verdict**](../judge-source/spec.md) : B1 à B9, C1.
3. [**Décider et greffer**](../apply-proposal/spec.md) : C2 à C7.

Chaque tranche a son dossier, avec ses écrans, ses scénarios et son plan : `/qa` joue ainsi une tranche à la fois. La première demande le socle (phase 7), la connexion et le modèle de données. Les écrans définitifs demandent la charte.

## Questions ouvertes
- [ ] Quel repo attacher à la tâche Claude ? — à trancher par Antoine avant la tranche 2. Une tâche Claude Code se crée avec au moins un repo, où elle peut créer des branches `claude/`. Recommandation : un petit repo dédié, qui ne contient que ses consignes. Cela corrigerait une ligne de l'ADR-001.
- [x] Hypothèses H1 à H8 — tranchées le 22/12/2026, voir « Données ».

## Sources

- Repo `in-the-loop` : `PRODUCT.md`, `docs/architecture.md`, `docs/glossary.md`, ADR-001 à 004.
- Repo `nexxia-skills`, version `794501f`.
- [Tâches planifiées Claude](https://code.claude.com/docs/en/routines.md), lu le 22/12/2026.
- [`wondelai/skills`](https://github.com/wondelai/skills) et [`mattpocock/skills`](https://github.com/mattpocock/skills), comptés le 22/12/2026.
