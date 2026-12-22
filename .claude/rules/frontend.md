---
paths:
  - "src/**/*.tsx"
  - "src/**/*.ts"
  - "app/**"
---
# Règles frontend

<!-- Écrit pour Next.js (App Router) + Drizzle + Neon. Accès à la base : règles dans database.md. -->

- Composants : fonction nommée, props typées explicitement, un composant par fichier, nom de fichier = nom du composant en PascalCase. Exception : les fichiers imposés par Next.js (`page.tsx`, `layout.tsx`, `route.ts`…).
- Lecture : dans un composant serveur, par une fonction de la couche serveur (`src/db/`). Pas de `useEffect` + `fetch`. TanStack Query seulement si un plan le justifie.
- Écriture : par une action serveur. Chacune relit la session, valide ses entrées par schéma, puis passe par la couche serveur. Une action serveur est une porte publique : la page qui l'appelle ne la protège pas.
- Aucun accès à la base depuis le navigateur : le client Drizzle est créé une seule fois dans `src/db/`, sous `import "server-only"`. Types déduits du schéma Drizzle, pas de `any`.
- Un composant client ne reçoit que les champs qu'il affiche. Aucun secret dans une variable `NEXT_PUBLIC_*`.
- UI : shadcn/ui + Tailwind. Couleurs, polices, espacements : tokens définis dans DESIGN.md et déclarés dans `@theme` (Tailwind v4), jamais de valeur arbitraire en dur (`#36f1a6`, `mt-[13px]`).
- Formulaires : react-hook-form + zod, le même schéma zod que côté serveur quand il existe.
- Montants : stocker en cents, formater à l'affichage avec `formatCents()` (`src/lib/money.ts`), locale `fr-BE`.
- États : chaque écran de liste gère vide / chargement / erreur. Chaque action asynchrone désactive son bouton pendant l'appel.
- Mobile d'abord : vérifier à 390 px avant 1440 px. Zones tactiles ≥ 44 px.
- Tests : Vitest + Testing Library, un fichier `*.test.tsx` à côté du composant pour toute logique conditionnelle. Pas de test de snapshot.
