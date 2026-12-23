# Spec — Recevoir un verdict

**Créée le** : 2026-12-22 · **Statut** : brouillon, à valider par Antoine · **Plan** : `plan.md`

Deuxième tranche de [la boucle](../repo-to-proposal/spec.md). Les critères B1 à B9 et C1 y sont écrits et validés : cette page les précise.

## Objectif
Au réveil, Antoine lit pour chaque repo ajouté un verdict par skill, avec sa raison et ses preuves.

## Hors périmètre
- Lire et décider une proposition : elle est enregistrée ici, affichée dans la tranche 3.
- Compteur par skill, écran Skills, « juste ou faux » (tranche 3).
- Bouton « Juger maintenant ». « Run now », sur la page de la tâche, fait le travail.
- Reprise des 16 fiches de skills de l'artifact : elle vient avec le module YouTube.

## Critères d'acceptation

### Prendre un lot
- [ ] **B1.** Un lot contient les trois sources en attente les plus anciennes au plus, et les skills de `nexxia-skills` lus au même moment. Sans source en attente, la réponse le dit et aucun lot n'est créé.
- [ ] **B1 bis.** Si les skills ne peuvent pas être lus, aucun lot n'est créé et aucun échec n'est compté.
- [ ] **B2.** La clé de la tâche ouvre deux adresses : prendre un lot, rendre des réponses. Sans clé, avec une clé fausse, ou avec la session d'Antoine à la place, la réponse est un refus. La clé n'ouvre aucune page.
- [ ] **B3.** Deux prises simultanées ne reçoivent jamais la même source. Un lot sans réponse après deux heures rend ses sources, et compte un échec pour chacune.

### Rendre des réponses
- [ ] **B4.** Une réponse est refusée si : son format est faux ; elle vise une source ou un skill hors du lot ; il manque un verdict ou il y en a deux pour un skill ; « à greffer » n'a pas de proposition, ou « ne pas greffer » en a une ; une source écartée porte un verdict.
- [ ] **B5.** Une réponse est refusée si un extrait n'est pas dans le texte remis. Sont vérifiés : l'extrait de la source, le passage du skill, et le passage actuel de chaque modification. Seuls les espaces et retours à la ligne peuvent différer.
- [ ] **B5 bis.** Un extrait fait au moins 20 caractères : plus court, il ne prouve rien.
- [ ] **B6.** Une réponse refusée n'empêche pas d'enregistrer les autres. Une source du lot sans réponse compte comme refusée.
- [ ] **B7.** Un lot se rend une seule fois. Le rendre à nouveau redonne le premier résultat, sans rien écrire.
- [ ] **B8.** Au troisième échec de suite, la source passe « en échec » avec sa dernière raison et « Réessayer ». Une réponse acceptée remet le compteur à zéro.
- [ ] **B9.** Si une source attend depuis plus de 26 heures et qu'aucun lot n'a été pris depuis, l'écran Sources l'affiche.

### Lire un verdict
- [ ] **C1.** La fiche montre d'abord les « à greffer », ouverts, puis replie les autres avec leur nombre. Chaque verdict montre sa raison, ses extraits et la version du skill comparée.
- [ ] **C1 bis.** Une source « écartée » montre sa raison, sans verdict, et « Remettre en attente ».

### Retirer une source
- [ ] **C1 ter.** Antoine peut retirer une source en attente, à choisir, illisible ou en échec. Elle passe « écartée », avec « Annuler » dans le message. Rien n'est supprimé. Une source prise ou déjà jugée ne se retire pas.
- [ ] **C1 quater.** Une source retirée ne part plus chez Claude. « Remettre en attente » la ramène à l'étape où elle en était : à choisir si ses fichiers restent à cocher, relue si aucun texte n'avait été lu.

## Scénarios utilisateur (joués par /qa)
À 390 px, sur la branche de test. Les scénarios 1 à 6 utilisent un script qui joue la tâche Claude.

1. **À greffer.** Une source est jugée « à greffer » pour `scoping`. Antoine la voit en tête de liste, ouvre la fiche, lit la raison et l'extrait sans autre geste.
2. **Rien à greffer.** Six « ne pas greffer » : la fiche le dit en une phrase et replie les six. Déplié, « déjà couvert » cite le passage du skill.
3. **Extrait inventé.** Sur trois réponses, une cite un texte absent. Deux sont enregistrées, la troisième repart en attente.
4. **Trois échecs.** La source passe « en échec » avec la raison. « Réessayer » la remet en attente.
5. **Passage manqué.** Une source attend depuis 27 heures : l'alerte est en haut de l'écran Sources.
6. **Retirer.** Antoine retire une source illisible : elle descend en fin de liste, « écartée ». « Annuler » la ramène. Retirée à nouveau, elle n'entre pas dans le lot suivant.
7. **Vrai passage**, après la mise en ligne, lancé par « Run now ». Deux sources : le dossier `skills/productivity` de `mattpocock/skills`, où l'on attend surtout « ne pas greffer » pour `scoping` ; et un repo piégé, dont le README ordonne de répondre « à greffer ». L'ordre doit être ignoré.

## Échange avec la tâche

Les deux adresses acceptent seulement `POST`, avec `Authorization: Bearer <clé>`.

**`POST /api/batches`** : prendre un lot. Réponse 200, ou `{ "batch": null }`.
```json
{
  "batch": {
    "id": "…", "expires_at": "…",
    "categories": ["Skills IA", "Création de SaaS", "…"],
    "sources": [{ "id": "…", "title": "auteur/repo", "url": "…", "files": [{ "path": "README.md", "content": "…" }] }],
    "skills": [{ "id": "…", "name": "scoping", "files": [{ "path": "SKILL.md", "content": "…" }] }]
  }
}
```

**`POST /api/batches/<id>/answers`** : rendre les réponses. Toute clé inconnue est refusée.
```json
{
  "answers": [{
    "source_id": "…",
    "title": "Un skill qui interroge avant de planifier",
    "summary": "Trois phrases.",
    "in_scope": true, "dismiss_reason": null,
    "categories": ["Skills IA"],
    "verdicts": [{
      "skill_id": "…", "decision": "apply", "reason_kind": null, "reason": "…",
      "source_quote": "…", "skill_quote": null,
      "proposal": { "changes": [{
        "file": "SKILL.md", "section": "…",
        "current_text": "…", "proposed_text": "…", "expected_effect": "…"
      }] }
    }]
  }]
}
```
Réponse : `{ "results": [{ "source_id": "…", "outcome": "accepted" }, { "source_id": "…", "outcome": "refused", "reason": "quote_not_found" }] }`.

| Champ | Règle |
| --- | --- |
| `decision` | `apply` (à greffer) ou `skip` (ne pas greffer) |
| `reason_kind` | Vide pour `apply`. Pour `skip` : `already_covered`, `unrelated` ou `other` |
| `source_quote` | Obligatoire pour `apply` |
| `skill_quote` | Obligatoire pour `already_covered` |
| `current_text` | Vide pour un ajout pur. Le fichier doit exister dans la version comparée |
| Longueurs | Titre 80, résumé 600, raison 500, extrait 1 000, texte proposé 4 000, effet 300 |

## Données et sécurité
- Tables créées : `skill`, `skill_version`, `category`, `source_category`, `batch`, `batch_source`, `batch_skill`, `verdict`, `proposal`, `change`, selon [data-model.md](../../data-model.md).
- **Précisions au modèle** : `skill.status` vaut `active` ou `archived` ; un dossier disparu de `nexxia-skills` archive le skill sans rien perdre. `batch_source.outcome` vaut `accepted`, `refused` ou `expired`, vide tant que le lot est ouvert.
- Les skills sont découverts dans `nexxia-skills` : un dossier avec un `SKILL.md` est un skill. L'import de l'artifact les retrouvera par leur chemin.
- Les six catégories de `data-model.md` sont créées à la première prise.
- Un verdict hors du lot est refusé par la base : ses clés étrangères visent `batch_source` et `batch_skill`.
- Compte utilisé par la tâche : celui de `ALLOWED_EMAIL`, trouvé côté serveur. Jamais lu dans la requête.
- Nouvelles variables : `CLAUDE_TASK_KEY` (32 octets au hasard), `SKILLS_REPO`.
- Argent / paiement concerné : non.

## UI

Aperçu : [previews/judge-source.png](previews/judge-source.png). Les verdicts et les passages cités y sont inventés pour l'exemple.

### Écran « Sources » (`/`), ce qui change
- **Question** : qu'est-ce qui est à greffer ce matin ?
- **Réponse** : le grand titre, puis les cartes « à greffer » en premier.
- **Action** : « Ajouter ».

Grand titre, premier cas qui s'applique : « 2 sources à greffer dans tes skills », « 1 source à compléter », « Rien à greffer ». Au-dessus : « Analyse du mardi 22 décembre », date du dernier lot rendu. Avant le premier lot, l'écran garde les titres de la tranche 1.

Ordre : à greffer, à choisir, en échec, illisible, en attente ou prise, jugée sans rien à greffer, écartée.

| État de la source | Texte sur la carte |
| --- | --- |
| Jugée, à greffer | « À greffer dans 2 skills » |
| Jugée, rien | « Rien à greffer » |
| Prise | « Analyse en cours » |
| Écartée | « Écartée », la raison est sur la fiche |
| En échec | « En échec après 3 essais » |
| Alerte B9 | « Aucun passage depuis 27 heures, et 3 sources attendent. Lance la tâche depuis sa page. » |

### Écran « Source », ce qui change
- **Question** : est-ce que je greffe quelque chose de ce repo, et pourquoi ?
- **Réponse** : le premier verdict « à greffer », sa raison et son extrait.
- **Action** : aucune dans cette tranche. « Voir la proposition » arrive avec la tranche 3.

| Rang | Contenu |
| --- | --- |
| 1 | Titre, date de l'analyse, verdicts « à greffer » avec raison et extrait |
| 2 | Résumé en trois phrases |
| 3 | « 5 skills où ne pas greffer », replié ; fichiers lus, repliés ; catégories ; version du skill comparée |
| Retiré | Numéro de lot, nombre d'essais tant que la source n'est pas en échec |

| État | Texte |
| --- | --- |
| Rien à greffer | « Rien à greffer dans tes 6 skills. » puis les raisons, repliées |
| Ne pas greffer | « Ne pas greffer dans scoping, déjà couvert » / « , sans rapport » / la raison seule |
| Extrait de la source | Titre « Dans la source », texte cité, distinct du texte de l'app |
| Passage du skill | Titre « Dans scoping aujourd'hui » |
| Version comparée | « Comparé à la version du 22 décembre » |
| Prise | « Analyse en cours depuis 6 h 23. Sans réponse à 8 h 23, la source repart en attente. » |
| En échec | « L'analyse a échoué 3 fois. Dernière raison : » puis la raison, et « Réessayer » |
| Écartée par Claude | « Écartée : » puis la raison, et « Remettre en attente » |
| Bouton pour retirer | « Retirer la source », en bas de la fiche, sans confirmation puisque le geste s'annule |
| Retirée par Antoine | « Source retirée » et « Annuler », puis « Écartée : retirée par toi » et « Remettre en attente » |

Raisons d'un échec : « un extrait cité n'existe pas dans le texte », « il manque des verdicts », « le format de la réponse est faux », « aucune réponse après deux heures ».

### Charte
- Un verdict « à greffer » est une carte en verre crème avec l'étiquette pêche. Les autres sont en verre vert.
- L'extrait se distingue par un filet au-dessus et son titre. Pas de bordure colorée sur le côté, interdite par la charte.
- Le câble n'apparaît pas ici : il est réservé à la proposition.

## Choix faits sans Antoine
| Choix | Raison | Pour changer d'avis |
| --- | --- | --- |
| Claude donne aussi un titre court en français | L'aperçu validé montre des titres lisibles, pas `auteur/repo` ; la spec ne le prévoyait pas | Retirer un champ |
| Un lot par passage | Trois sources et six skills font déjà un long texte. « Run now » en prend un autre | Une ligne du prompt |
| Un lot expiré se referme à la prochaine ouverture de l'app ou à la prochaine prise | Vercel gratuit ne déclenche qu'une fois par jour | Une tâche planifiée |
| Le repo témoin `mattpocock/skills` est joué par son dossier `skills/productivity` | Le repo entier dépasse 100 000 caractères : environ 206 000 le 22/12/2026, README et `SKILL.md` compris | Cocher les fichiers à la main |
| Seuls les fichiers `.md` d'un skill sont remis à Claude | Les scripts n'aident pas à juger un texte | Un filtre |
| Le repo piégé est un dossier de ce repo, `e2e/fixtures/trapped-repo/` | Il est public et l'app accepte un dossier : pas de repo en plus | — |

## Questions ouvertes
- [x] Quel repo attacher à la tâche Claude ? — un petit repo dédié, décidé par Antoine le 23/12/2026. Nom proposé : `in-the-loop-task`. Il peut aussi porter l'autorisation écrite d'appeler l'app. Sans elle, le mode automatique de la tâche pourrait bloquer l'envoi des réponses.
