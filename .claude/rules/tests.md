---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "e2e/**"
  - "tests/**"
---
# Règles tests

- Nom du test = comportement en français lisible : `it("refuse une réservation si le cours est complet")`.
- Arrange / Act / Assert séparés par une ligne vide. Un comportement par test.
- Données : factories dans `tests/factories/`, jamais de fixtures copiées-collées de 80 lignes.
- Base : tests unitaires sans base ; tests d'intégration et e2e contre une branche Neon de test, jamais contre la production. La suite refuse de démarrer si l'adresse de la base de test manque.
- Isolation : au moins un test par table, avec deux comptes, qui prouve que l'un ne lit, ne modifie et ne supprime rien de l'autre, et qu'une clé étrangère vers l'autre compte est refusée. Aucune RLS ne rattrape un filtre oublié : ce test est la preuve.
- Structure : un test lit le catalogue Postgres et échoue si une table métier n'a pas `account_id NOT NULL`, ou si une clé étrangère entre tables métier ne l'inclut pas.
- E2E (Playwright) : un fichier par parcours utilisateur de la spec, sélecteurs par rôle ou `data-testid`, jamais par classe CSS.
- Interdit : `test.skip`, `test.only`, `--no-verify`, `expect(true).toBe(true)`, `sleep()` fixe pour attendre l'UI.
- Le cycle rouge → vert est celui du skill `test-driven-development` ; ne pas le réinventer ici.
