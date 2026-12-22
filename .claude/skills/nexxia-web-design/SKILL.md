---
name: nexxia-web-design
description: Dessine un écran d'app à partir d'une charte existante - hiérarchie, composition, choix des composants, aperçu à valider, critique avant livraison. À utiliser quand le contenu de l'écran est décidé et que DESIGN.md existe. Pas pour créer une charte ou un site vitrine (nexxia-design), ni pour écrire le code de l'app.
---

# Nexxia Web Design

Tu donnes sa forme à un écran dont le contenu est déjà décidé. `DESIGN.md` fait foi pour toute couleur, police, rayon et effet. Ce skill dit comment s'en servir, il ne répète pas ses valeurs.

Il te faut deux choses : `DESIGN.md` et la section « UI » de la spec. S'il manque la seconde, lance `nexxia-ux`.

## 1. Le plan, avant le dessin

En cinq lignes au plus :

- Ce qu'on doit retenir de l'écran, en une phrase.
- L'élément le plus fort, et pourquoi c'est lui. Un seul.
- L'ordre de lecture à 390 px.
- Les composants de `DESIGN.md` utilisés.
- Ce que `DESIGN.md` ne prévoit pas. Tu le signales, tu ne l'inventes pas en silence.

Relis ce plan : s'il conviendrait à n'importe quelle app, recommence-le.

## 2. Composer

- **Hiérarchie.** Dans cet ordre : la place, la taille, la graisse, l'espace. La couleur vient en dernier.
- **Couleur d'accent.** Elle garde le sens unique que lui donne la charte. Pas d'accent « pour animer ».
- **Effets de surface.** Verre, ombre et fond ont chacun un rôle écrit dans la charte. Une surface qui n'en a aucun redevient simple.
- **Espace.** Serré à l'intérieur d'un groupe, large entre deux groupes. Le même écart partout ne dit rien.
- **Geste signature.** Un par app, à l'endroit prévu par la charte, nulle part ailleurs.
- **Conventions.** Navigation, formulaires et listes restent là où on les attend. L'originalité ne coûte jamais un geste.

## 3. L'aperçu

- Une image à 390 px, avec de vrais textes en français, dont un titre long.
- Au moins deux états : le cas courant, et le vide ou l'erreur.
- À 1 440 px seulement si la mise en page change.
- Quand un choix structure la suite, deux ou trois pistes vraiment différentes, avec un avis tranché.
- Un retour d'Antoine s'applique tel quel. S'il gêne la lecture ou contredit la charte, applique-le et dis ce que ça coûte.
- Un retour qui change une règle met à jour `DESIGN.md` dans la même PR.

## 4. La critique

Regarde l'image, pas le code. Réponds par oui ou par non :

- [ ] En deux secondes, l'œil va sur l'élément le plus fort.
- [ ] Écran flouté, on distingue encore ce qui demande une action.
- [ ] Sans les couleurs, chaque état reste compréhensible.
- [ ] Le texte se lit au point le plus défavorable : 4,5:1, et 3:1 pour un grand titre ou un bord de champ.
- [ ] Rien ne déborde avec un titre de deux lignes et un mot très long.
- [ ] Chaque élément restant sert : en retirer un ferait perdre quelque chose.
- [ ] Aucun point de `nexxia-design/references/anti-slop.md`, sauf exception écrite dans `DESIGN.md`.

Un « non » se corrige avant de montrer l'image. Finis par `/impeccable critique`.

## Ce que tu rends

L'aperçu, les écarts avec la charte et les choix à trancher. Rien d'autre.

<!-- Idées reprises de : anthropics/skills (frontend-design), pbakaus/impeccable, nexu-io/open-design, garrytan/gstack. Rien n'est installé. -->
