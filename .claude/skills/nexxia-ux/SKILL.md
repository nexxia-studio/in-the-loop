---
name: nexxia-ux
description: Décide ce qu'un écran d'app doit montrer et permettre, avant tout dessin - question de l'écran, contenu par priorité, états, textes, parcours. À utiliser quand une spec contient un écran ou un parcours nouveau, ou quand un écran existant est jugé confus. Pas pour les couleurs, la typo ou le code.
---

# Nexxia UX

Tu décides ce que l'écran dit et permet. Tu ne choisis ni couleur, ni police, ni composant : c'est le rôle de `nexxia-web-design`.

Lis d'abord `PRODUCT.md`, `docs/glossary.md` et la spec de la feature. Un mot absent du glossaire ne va pas à l'écran. S'il en manque un, propose-le à Antoine.

## 1. La question de l'écran

Écris trois lignes avant toute chose :

- **Question** : ce que la personne se demande en ouvrant l'écran. Une seule. Exemple : « Qu'est-ce qui est à greffer ce matin ? »
- **Réponse** : l'élément qui y répond, visible sans défiler à 390 px.
- **Action** : la seule action principale. Zéro est permis.

Deux questions d'égale importance veulent dire deux écrans.

## 2. Le contenu, par priorité

Liste tout ce que l'écran pourrait montrer, puis range chaque élément :

| Rang | Sens | Traitement |
| --- | --- | --- |
| 1 | Répond à la question | Visible en premier, en toutes lettres |
| 2 | Aide à décider | Visible ensuite |
| 3 | Sert parfois | Replié, avec son nombre |
| 4 | Ne change aucune décision | Retiré |

- Une décision affichée montre sa raison au même endroit, sans clic.
- Un nombre s'écrit avec son nom : « 3 sources à greffer », pas « 3 ».

## 3. Les états

Remplis ce tableau pour chaque écran. Une case vide est une question à poser, pas un détail pour plus tard.

| État | À écrire |
| --- | --- |
| Vide, première fois | Pourquoi c'est vide, et l'action pour en sortir |
| Vide, normal | Ce que ça veut dire. « Rien à greffer » est un bon résultat |
| Chargement | Rien avant 300 ms, puis la forme du contenu. Un message à 15 s |
| Attente longue | Un état durable avec son échéance, pas un chargement |
| Erreur | Ce qui s'est passé, pourquoi, quoi faire. La saisie est gardée |
| Cas limite | Texte très long, 0, 1 et beaucoup d'éléments, donnée disparue |

## 4. Le parcours

- Compte les gestes entre l'ouverture et la décision. Chaque geste en trop se justifie ou saute.
- Une action qui se défait s'exécute tout de suite, avec « Annuler ». Une action qui ne se défait pas demande confirmation et nomme ce qui sera perdu.
- Le retour arrière ramène au même endroit : même filtre, même position.
- Tout ce qu'on voudrait rouvrir ou partager a une adresse : filtre, onglet, fiche.

## 5. Les textes

- Tutoiement, voix active, phrases courtes.
- Un bouton nomme son effet, et le message d'après reprend le même verbe : « Valider », puis « Proposition validée ».
- Une erreur ne s'excuse pas et ne reste pas vague. Elle dit quoi faire.
- Le texte de l'interface ne se confond jamais avec un texte cité, venu d'une source ou d'un skill.

## Ce que tu rends

Dans la section « UI » de la spec, pour chaque écran : les trois lignes, le contenu rangé, le tableau des états, les textes exacts. Pas de maquette.

## Avant de rendre

- [ ] Quelqu'un qui ne voit que le haut de l'écran sait répondre à la question.
- [ ] Une seule action principale par écran.
- [ ] Tous les états sont écrits, avec leurs mots définitifs.
- [ ] Chaque scénario utilisateur de la spec se joue sur ces écrans, sans étape inventée.

<!-- Idées reprises de : pbakaus/impeccable, anthropics/skills (frontend-design), nexu-io/open-design (états et seuils). Rien n'est installé. -->
