# Spec — Décider et greffer

**Créée le** : 2026-12-22 · **Statut** : brouillon, à valider par Antoine · **Plan** : `plan.md`

Troisième tranche de [la boucle](../repo-to-proposal/spec.md). Les critères C2 à C7 y sont écrits et validés : cette page les précise. Après elle, le pari se mesure.

## Objectif
Antoine lit une proposition, tranche en un geste, et repart avec un texte prêt à coller dans son skill.

## Hors périmètre
- Écrire dans `nexxia-skills` (ADR-004).
- Modifier le texte d'une proposition dans l'app, ou en valider une partie.
- Regrouper plusieurs propositions pour un même skill.

## Critères d'acceptation

### Décider
- [ ] **C2.** Passages permis : proposée vers validée ou refusée ; validée vers greffée. « Annuler » revient d'un pas en arrière. Tout autre passage est refusé par le serveur.
- [ ] **C2 bis.** Refuser agit tout de suite, sans demander de raison. La raison peut être ajoutée ensuite, en 300 caractères au plus.
- [ ] **C2 ter.** Si la proposition a changé dans un autre onglet, l'action ne s'applique pas et l'app montre l'état à jour.
- [ ] **C3.** « Copier » apparaît une fois la proposition validée. Il copie le format ci-dessous. Si le navigateur refuse, le texte s'affiche, sélectionnable.
- [ ] **C4.** À l'ouverture, l'app relit le skill. Si un passage actuel a disparu, la proposition affiche « à revoir », dit lequel, et propose de rejuger la source. Elle reste utilisable.
- [ ] **C4 bis.** Si GitHub ne répond pas, la dernière version connue sert, et l'app le dit.
- [ ] **C4 ter.** Rejuger remet la source en attente. Quand le nouveau verdict arrive, l'ancienne proposition reste lisible, marquée « remplacée », sans action.
- [ ] **C5.** « Marquer comme greffée » relit le skill. S'il n'a pas changé depuis l'analyse, elle est marquée quand même, avec un avertissement.

### Suivre
- [ ] **C6.** Le compteur d'un skill est le nombre de sources dont le verdict courant est « à greffer » et dont la proposition n'est ni greffée ni refusée. Toucher un skill ouvre ses sources.
- [ ] **C6 bis.** La liste des sources compte pareil : une source dont toutes les propositions sont greffées ou refusées n'est plus « à greffer ».
- [ ] **C7.** Chaque verdict porte « Juste » et « Faux », y compris les « ne pas greffer ». Un second appui efface l'avis.
- [ ] **C7 bis.** « Verdicts relus » marque la source. L'écran Skills affiche où en est le pari sur les 10 premiers repos relus.

## Scénarios utilisateur (joués par /qa)
À 390 px, sur la branche de test, avec le script de la tranche 2.

1. **Greffer.** Antoine ouvre une proposition pour `scoping`, la valide, la copie, la marque greffée. Le compteur passe de 1 à 0.
2. **Refuser, puis annuler.** Il refuse, touche « Annuler », et la proposition redevient « proposée ». Le compteur suit.
3. **Skill modifié entre-temps.** Le passage visé a disparu : « à revoir ». Il demande à rejuger, la source repasse en attente.
4. **Greffée sans changement.** Le skill n'a pas bougé sur GitHub : l'app avertit et marque quand même.
5. **Mesurer.** Il marque un verdict « Faux », puis « Verdicts relus ». La ligne du pari avance d'un repo.
6. **Le vrai trajet**, en production : une proposition réelle greffée dans `nexxia-skills`, du téléphone au commit.

## Texte copié

```text
Skill : scoping
Source : https://github.com/auteur/repo

Modification 1 sur 2
Fichier : SKILL.md
Section : Poser les questions

Passage actuel :
Pose tes questions par tours, jusqu'à ce que rien ne soit supposé.

Texte proposé :
Pose tes questions par tours, jusqu'à ce que rien ne soit supposé. Donne à chacune la réponse que tu recommandes.
```
Pour un ajout pur, « Passage actuel » devient « À ajouter dans cette section ». L'effet attendu n'est pas copié : C3 ne le liste pas.

## Données et sécurité
- Aucune table ni colonne nouvelle : tout est posé par la tranche 2.
- `proposal.status` : `proposed`, `validated`, `rejected`, `applied`.
- « À revoir » et « remplacée » sont calculés à l'affichage, jamais enregistrés.
- Accès : session d'Antoine. La clé de la tâche n'ouvre rien ici.
- Argent / paiement concerné : non.

## UI

Aperçu : [previews/apply-proposal.png](previews/apply-proposal.png). Les textes de skills y sont inventés pour l'exemple.

### Écran « Proposition » (`/proposals/<id>`)
- **Question** : est-ce que je change mon skill comme ça ?
- **Réponse** : le passage actuel et le texte proposé, l'un sous l'autre, reliés par le câble.
- **Action** : « Valider », puis « Copier », puis plus rien.

| Rang | Contenu |
| --- | --- |
| 1 | « Proposition pour scoping », fichier et section, passage actuel, texte proposé |
| 2 | Effet attendu, raison du verdict, date de l'analyse |
| 3 | Lien vers la source et vers le fichier du skill |
| Retiré | Résumé de la source, autres verdicts : ils sont sur sa fiche |

| État | Barre du bas | Texte |
| --- | --- | --- |
| Proposée | « Refuser », « Valider » | |
| Validée | « Marquer comme greffée », « Copier » | « Proposition validée » et « Annuler » |
| Copiée | Idem | « Copié. Colle-le dans ton skill, puis marque la proposition comme greffée. » |
| Refusée | Sources, Skills | « Proposition refusée », « Annuler » et « Ajouter une raison » |
| Greffée | Sources, Skills | « Proposition greffée le mardi 22 décembre » et « Annuler » |
| Greffée sans changement | Idem | « Proposition greffée. Sur GitHub, scoping n'a pas changé depuis l'analyse : vérifie que ta modification est poussée. » |
| À revoir | Selon l'état | « À revoir : ce passage n'est plus dans SKILL.md. » et « Rejuger la source » |
| Skill non relu | Selon l'état | « GitHub ne répond pas. Comparé à la version du 22 décembre. » |
| Remplacée | Sources, Skills | « Remplacée par une analyse plus récente. » et « Voir la source » |
| Changée ailleurs | Selon le nouvel état | « Cette proposition a changé entre-temps. Voici son état actuel. » |
| Copie impossible | Idem validée | « La copie a échoué. Sélectionne le texte ci-dessous. » |
| Plusieurs modifications | Une seule barre | « Modification 1 sur 3 », chacune avec son câble |
| Ajout pur | | Pas de passage actuel ni de câble : « À ajouter dans la section Poser les questions » |

### Écran « Skills » (`/skills`)
- **Question** : quel skill a du retard ?
- **Réponse** : les skills qui ont quelque chose à greffer, en premier.
- **Action** : aucune. Toucher un skill ouvre ses sources.

| Rang | Contenu |
| --- | --- |
| 1 | Titre « 2 skills à améliorer », ou « Rien à greffer » ; nom du skill et compteur en toutes lettres |
| 2 | Description du skill, une ligne |
| 3 | Le pari, sous la liste |
| Retiré | Version, nombre de verdicts, historique |

| État | Texte |
| --- | --- |
| Vide | « Aucun skill lu. Ils arrivent au premier passage de la tâche. » |
| À zéro | « Rien à greffer » |
| Archivé | Masqué, sauf s'il lui reste une proposition ouverte : « N'est plus dans nexxia-skills » |
| Liste filtrée | Sur Sources : « À greffer dans scoping » et « Voir toutes les sources ». Filtre dans l'adresse : `/?skill=scoping` |
| Le pari, en cours | « Le pari : 4 repos relus sur 10, 1 proposition greffée, 1 repo avec un verdict faux. » |
| Le pari, fini | « Pari tenu » ou « Pari perdu », puis les mêmes chiffres |

### Écran « Source », ce qui change
- Chaque « à greffer » porte « Voir la proposition », ou son issue : « Proposition greffée », « Proposition refusée ».
- « Juste » et « Faux » sous chaque verdict. « Verdicts relus » en bas de la fiche, puis « Relus le mardi 22 décembre ».
- « Rejuger la source » : « La source repart en attente. Les verdicts actuels restent jusqu'au prochain passage. »

### Charte
- Un ajout pur n'a pas de câble : il n'y a rien à relier.
- Un texte long ne laisse pas de place au câble : il longe le bord droit, comme prévu par la charte.
- Les mots retirés sont barrés, les mots ajoutés surlignés. Si plus de la moitié du texte change, le texte proposé s'affiche sans surlignage : tout surligner ne montre plus rien.

## Choix faits sans Antoine
| Choix | Pour changer d'avis |
| --- | --- |
| « Annuler » vaut aussi pour Valider et Greffée | Retirer deux passages permis |
| L'avancement du pari est sur l'écran Skills : la spec demandait la mesure, pas son emplacement | Déplacer une ligne |
| Un repo compte comme « sans verdict faux » dès que ses verdicts sont relus et qu'aucun n'est marqué « Faux » | Une condition |
| Rejuger une source rend ses propositions ouvertes « remplacées », même validées | Demander confirmation avant |

## Questions ouvertes
Aucune ne bloque cette tranche.
