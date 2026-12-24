---
name: In the Loop
description: Charte d'un outil de veille personnel, lu le matin sur téléphone.
colors:
  background: "#3F534A"
  foreground: "#F1F7F4"
  foreground-muted: "#D3E2DA"
  cream: "#F2F1EB"
  ink: "#14231D"
  ink-muted: "#1F2F28"
  button-ink: "#1B2C25"
  graft: "#FFB59A"
  graft-ink: "#3A1A10"
  field: "#31463D"
  control-border: "rgb(255 255 255 / 0.55)"
  warning: "#6B4700"
  error: "#9B1C1C"
  glass-fallback: "#CED1CB"
typography:
  screen-title:
    fontFamily: "Poppins, sans-serif"
    fontSize: 29px
    fontWeight: 900
    lineHeight: 1.14
    letterSpacing: -0.005em
  card-title:
    fontFamily: "Poppins, sans-serif"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.005em
  section-title:
    fontFamily: "Poppins, sans-serif"
    fontSize: 19px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.005em
  body:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  detail:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  mark: 5px
  tag: 8px
  control: 14px
  dock-item: 18px
  card: 22px
  dock: 26px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  cable-gap: 46px
components:
  button-primary:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.button-ink}"
    rounded: "{rounded.control}"
    height: 48px
  tag-graft:
    backgroundColor: "{colors.graft}"
    textColor: "{colors.graft-ink}"
    rounded: "{rounded.tag}"
  field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    height: 48px
---

# DESIGN.md : In the Loop

Charte validée par Antoine le 22/12/2026. Les valeurs marquées `provisoire` se règlent sur le premier écran réel.

## Overview

**Ce qu'on doit retenir :** « En une minute, je sais quoi greffer, et pourquoi. » Tout choix visuel sert cette phrase.

**L'idée directrice : le branchement.** Une idée venue d'ailleurs se branche sur un passage de skill. Le fond est vert et calme. Ce qui mérite l'attention ressort en verre crème, et ce qui est à greffer se signale en pêche.

**Scène d'usage :** Antoine, le matin, téléphone en main, lit quelques fiches et tranche. Un seul thème, celui-ci : pas de version claire ou sombre à part.

**Curseurs :** VARIANCE 4, MOTION 2, DENSITY 5. Le préréglage App SaaS du kit est 4 / 3 / 6. Moins de mouvement, parce que l'outil s'ouvre chaque jour. Un peu plus d'air, parce qu'on y lit de vrais textes.

**L'outil reste un outil.** La personnalité passe par la couleur, les titres, le verre et un seul geste signature. La navigation, les formulaires et les listes restent conventionnels.

## Colors

| Rôle | Token | Valeur | Contraste calculé |
| --- | --- | --- | --- |
| Fond de page, uni | `background` | `#3F534A` | |
| Texte sur le fond | `foreground` | `#F1F7F4` | 7,6:1 |
| Texte secondaire sur le fond | `foreground-muted` | `#D3E2DA` | 6,2:1 |
| Boutons, teinte des cartes crème | `cream` | `#F2F1EB` | 12,9:1 avec `button-ink` |
| Texte sur carte crème | `ink` | `#14231D` | 9,0:1 au point le plus sombre |
| Texte secondaire sur carte crème | `ink-muted` | `#1F2F28` | 7,7:1 au point le plus sombre |
| À greffer, ajouté au skill | `graft` | `#FFB59A` | 9,2:1 avec `graft-ink` |
| Fond de champ | `field` | `#31463D` | 7,6:1 avec `foreground-muted` |
| Bord de champ | `control-border` | blanc à 55 % | 3,8:1 sur le fond |
| Attention | `warning` | `#6B4700` | 7,4:1 sur `cream` |
| Erreur | `error` | `#9B1C1C` | 7,2:1 sur `cream` |

**Règle du fond.** Le fond est uni. Pas de dégradé, pas de nuance, pas d'ombre diffuse qui le salit.

**Règle du pêche.** Le pêche veut dire « à greffer » : étiquette de verdict, mots ajoutés au skill, câble. Il ne colore ni un bouton, ni un lien, ni une confirmation. Une liste où rien n'est à greffer ne contient donc aucun pêche.

**Règle du mot.** Une couleur ne porte jamais seule un sens. Chaque verdict et chaque état s'écrit en toutes lettres.

« Ne pas greffer » s'affiche en `foreground-muted`, jamais en rouge : un refus argumenté est un bon résultat. Erreur et attention s'affichent dans un bloc `cream` opaque, avec une icône et un mot, pour ne pas se confondre avec le pêche.

## Typography

- **Poppins Black** pour le grand titre, une seule fois par écran.
- **Poppins Semi-Bold** pour les titres de cartes et de sections.
- **Instrument Sans** pour tout le reste : texte, étiquettes (650), boutons (600), champs, dates.

Règles :

- Cinq styles, aucun autre. Rien sous 14 px. Les champs restent à 16 px, sinon iOS zoome.
- Poppins ne sert jamais au texte courant.
- Largeur de lecture de 65 caractères au plus.
- `tabular-nums` sur les compteurs et les dates, `text-wrap: balance` sur les titres.
- Majuscule en début de phrase seulement. Pas de capitales espacées.

Les deux polices sont sous licence OFL. Elles se servent depuis l'app avec `next/font`.

## Layout

- Conçu à 390 px, puis élargi. Marges latérales de 16 px, 12 px entre deux cartes.
- La date de l'analyse est toujours visible : au-dessus du grand titre dans la liste, sous le titre sur une proposition. Format : « Analyse du mardi 22 décembre ».
- **Téléphone :** barre flottante en bas, à deux entrées, Sources et Skills. Sur une proposition, elle porte les actions. Elle reste au-dessus de la zone sûre, et la liste garde assez d'espace en bas pour que rien ne reste caché dessous.
- **À partir de 1 024 px :** liste à gauche, fiche à droite. La barre du bas devient une colonne latérale. `provisoire`
- Les sources « à greffer » passent en premier dans la liste.
- Une fiche de source montre d'abord les verdicts « à greffer ». Les autres sont repliés, avec leur nombre.
- Filtres, onglet et fiche ouverte sont inscrits dans l'URL. Le retour arrière ramène à la même position.

## Elevation & Depth

La profondeur vient du verre. Il en existe trois, et chacun a un rôle.

| Verre | Où | Recette |
| --- | --- | --- |
| Crème | Source « à greffer », passage actuel, texte proposé | `cream` à 86, 70 puis 80 % en biais (160°), flou 5 px, bord supérieur blanc |
| Vert | Source écartée, en attente ou déjà traitée | blanc à 13, 3 puis 7 % sur un voile vert à 10 %, bord supérieur blanc à 42 % |
| Barre | Barre du bas | `rgb(50 68 60 / 0.93)`, presque opaque, flou 16 px |

- **Règle du tri.** Le verre crème veut dire « ça demande ton attention ». Une carte qui n'attend rien de toi reste en verre vert.
- La barre est presque opaque, parce que des cartes crème défilent dessous et que son texte doit rester lisible.
- L'entrée courante de la barre porte un fond `foreground` à 15 % et un bord de 1 px `control-border` : le fond seul ne se voit pas assez.
- Le flou (`backdrop-filter`) se pose seulement là où quelque chose passe derrière : cartes d'une proposition et barre. Dans la liste, il coûterait en fluidité sans rien montrer.
- Jamais de verre sur du verre, sauf les éléments de la barre.
- Avec `prefers-reduced-transparency`, ou sans prise en charge du flou, les cartes crème passent en `glass-fallback` uni et la barre devient opaque.
- Une seule ombre, courte, sous les cartes : `0 1px 2px rgb(14 30 24 / 0.3)`.

## Shapes

- 22 px pour une carte, 14 px pour un contrôle, 8 px pour une étiquette, 5 px pour un surlignage.
- Rayons concentriques : la barre fait 26 px, sa marge 8 px, ses éléments 18 px.
- Icônes Phosphor, graisse regular, 20 ou 24 px, toujours à côté d'un mot.

**Le geste signature : le câble.** Sur une proposition, un câble pêche de 9 px part du passage actuel, sort de la carte et rejoint le texte proposé. On le devine à travers le verre. C'est le branchement, dessiné.

- Il apparaît une fois par modification, et nulle part ailleurs : pas dans la liste, pas en décor.
- Il ne passe jamais derrière un texte. Quand la place manque, il longe le bord droit.
- Il se trace une seule fois à l'ouverture, en 300 ms. `provisoire`
- Il est décoratif pour un lecteur d'écran : « Passage actuel » et « Texte proposé » suffisent.

## Components

**Carte de source.** Titre, puis étiquette « À greffer dans 2 skills », ou état en `foreground-muted`. Deux lignes de titre au plus, puis coupure. Toute la carte est cliquable.

**Verdict.** Le mot, puis le skill, puis la raison. « À greffer » sur `graft`. « Ne pas greffer » sans étiquette.

**Compteur de skill.** « 3 sources à greffer », en toutes lettres. À zéro : « Rien à greffer », sans pêche.

**Proposition.** Fichier et section, passage actuel, câble, texte proposé, effet attendu. Les mots ajoutés sont surlignés en `graft`, les mots retirés sont barrés dans le passage actuel. Actions : Valider, Refuser, puis Copier et Marquer comme greffée une fois validée.

**Boutons.** Un seul principal par écran, en `cream`, 48 px de haut. L'action secondaire est en verre dans la barre. Pas de bouton crème posé sur une carte crème. Zone tactile de 44 px au moins partout.

**Focus.** Contour de 2 px, décalé de 2 px, en `cream` sur le fond vert et en `ink` sur une carte crème.

**États.** Chaque écran en prévoit cinq.

| État | Ce qu'on montre |
| --- | --- |
| Chargement | Rien avant 300 ms, puis la forme des cartes en verre vert. Message « Ça prend plus de temps que prévu » à 15 s. |
| Vide | Une phrase et l'action pour en sortir. Exemple : « Aucune source. Colle l'adresse d'un repo GitHub. » |
| Erreur | Ce qui s'est passé, pourquoi, et quoi faire. À côté du champ concerné. La saisie est conservée. |
| Rempli | Le cas courant. |
| Cas limite | Titre très long, six skills « à greffer », source coupée, passage du skill disparu. |

« En attente du prochain passage » n'est pas un chargement : c'est un état durable, écrit avec l'heure du passage quand elle est connue.

**Mouvement.** 150 à 220 ms à l'entrée, plus court à la sortie, sur `transform` et `opacity` seulement. Le tracé du câble est la seule exception. Avec `prefers-reduced-motion`, tout est immédiat, le câble compris.

**Textes.** Les mots du glossaire, tutoiement, une action garde le même verbe du bouton au message : Valider, puis « Proposition validée ». Refuser s'annule depuis le message affiché après l'action.

## Do's and Don'ts

**À faire**

- Montrer la raison d'un verdict sans demander un clic de plus.
- Garder le pêche pour « à greffer » et le verre crème pour ce qui attend une décision.
- Afficher tout texte tiers comme du texte, sans HTML ni image chargée.
- Vérifier le contraste au point le plus défavorable du verre, pas sur sa couleur moyenne.
- Tester chaque écran à 390 px avec un titre long et une liste vide.

**À éviter**

- Ressembler à BeMyBrain. Le verre est commun aux deux, par choix d'Antoine. La différence tient au fond vert uni, au crème, au pêche et au câble. Pas de brume bleu lilas, pas d'indigo, pas de Space Grotesk ni d'Inter.
- Le verre comme décor. L'anti-slop du kit le déconseille « partout » : ici, il sert à trier.
- Les tics de l'IA : fonds dégradés, surtitres en capitales, chaînes de « · », flèches sur les boutons, mot coloré au milieu d'un titre.
- Une carte dans une carte, une bordure colorée sur le côté d'un bloc.
- Un score, un pourcentage ou une jauge pour un verdict : c'est oui ou non, avec une raison.
- Imiter la charte d'une marque connue.
