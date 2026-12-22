---
name: nexxia-front-end
description: Règles pour coder et vérifier un écran d'app en Next.js, Tailwind et shadcn/ui - tokens, HTML juste, clavier, formulaires, URL, fluidité, mouvement, contrôle au navigateur. À utiliser quand on écrit ou relit un composant ou un écran. Pas pour décider du contenu ou de l'apparence, ni pour les sites Astro ou Shopify.
---

# Nexxia Front-end

Tu transformes un écran décidé et dessiné en code juste. Le cycle de test reste celui de `test-driven-development`, et les règles de `.claude/rules/frontend.md` s'appliquent. En cas de conflit, la règle du repo gagne : signale-le.

## 1. Tokens

- Toute valeur visuelle vient de `DESIGN.md`, déclarée une fois dans `@theme` (Tailwind v4). Aucune couleur ni taille en dur dans un composant.
- Un composant shadcn/ui est réglé sur les tokens avant son premier usage.
- Les polices passent par `next/font`, avec les seules graisses utilisées.
- `color-scheme` et `theme-color` suivent le fond de la charte.

## 2. HTML et clavier

- Une action est un `<button>`, une navigation est un `<Link>`. Jamais de `div` cliquable.
- Une carte cliquable contient un seul lien étendu à toute sa surface. Pas de bouton dans un lien.
- Un seul `h1`, puis des niveaux dans l'ordre.
- Focus visible partout avec `:focus-visible`. Une barre fixe ne recouvre jamais l'élément qui a le focus.
- Un message qui apparaît est annoncé (`aria-live="polite"`). Une icône décorative ou un dessin porte `aria-hidden`.
- Zone tactile de 44 px au moins, marges `env(safe-area-inset-*)` autour d'une barre fixe. Le zoom n'est jamais bloqué.

## 3. Formulaires

- Un vrai `<label>`, le bon `type`, un `name`, un `autocomplete`. Une adresse web : `type="url"`, sans correcteur.
- Le collage marche toujours. Les espaces autour sont retirés.
- Le bouton reste actif jusqu'à l'envoi, puis se désactive pendant l'appel.
- L'erreur s'affiche sous le champ, le focus y va, la saisie reste.

## 4. État et données

- Filtre, onglet et fiche ouverte vivent dans l'URL, pas dans un `useState`.
- Composant serveur par défaut. `"use client"` descend au plus petit composant qui en a besoin.
- Dates et nombres passent par `Intl`, en `fr-BE`, avec un fuseau fixé. Sinon le serveur et le navigateur n'affichent pas la même chose.
- Un texte venu d'ailleurs s'affiche comme du texte. Jamais de `dangerouslySetInnerHTML`, jamais d'image distante. Un lien tiers accepte seulement `https:`.
- Un texte long a sa règle : coupure, `line-clamp` ou retour à la ligne, et `min-w-0` dans un conteneur flex.

## 5. Mouvement et effets

- Sous MOTION 4, des transitions CSS suffisent. Aucune bibliothèque d'animation.
- On anime `transform` et `opacity`, avec des propriétés nommées. Jamais `transition: all`. La sortie est plus courte que l'entrée.
- `prefers-reduced-motion` donne le résultat final tout de suite.
- `backdrop-filter` se pose seulement là où quelque chose passe derrière, avec un fond uni en repli (`@supports` et `prefers-reduced-transparency`).
- Au-delà de 50 éléments, une liste utilise `content-visibility: auto` ou se découpe en pages.

## 6. Vérifier dans le navigateur

« Ça compile » n'est pas une vérification. Avant de rendre la tâche :

1. Captures à 390 px et 1 440 px, pour chaque état prévu par la spec.
2. Aucun défilement horizontal, avec un titre long et un mot sans espace.
3. Le parcours entier au clavier.
4. Contraste mesuré sur la capture, au point le plus défavorable. Sur du verre, avec un élément clair puis un foncé dessous.
5. Mouvement réduit activé.
6. Console du navigateur sans erreur ni avertissement d'hydratation.

## Ce que tu rends

Le code et ses tests, les captures, et les points non vérifiés s'il en reste. En relecture : une ligne par problème, `fichier:ligne`, le constat, la correction.

<!-- Idées reprises de : vercel-labs/web-interface-guidelines, affaan-m/ecc, pbakaus/impeccable. Rien n'est installé. -->
