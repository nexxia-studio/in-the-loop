import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// Le client de la base et ses pilotes restent dans src/db/, où le filtre de compte est imposé.
const dbClient = "db/+(\\./+)*client(\\.[cm]?[jt]sx?)?$";
const dbDrivers = "^(pg|pg-pool|drizzle-orm/node-postgres)(/.*)?$";
const dbMessage = "La base ne s'ouvre que dans src/db/.";

// no-restricted-imports ignore import() : le sélecteur le couvre, chaîne simple ou gabarit.
// Un chemin calculé à l'exécution passe entre les mailles.
const dynamicImports = [dbClient, dbDrivers].flatMap((pattern) => {
  const regex = `/${pattern.replaceAll("/", "\\/")}/i`;
  return [
    `ImportExpression > Literal.source[value=${regex}]`,
    `ImportExpression > TemplateLiteral.source > TemplateElement[value.raw=${regex}]`,
  ].map((selector) => ({ selector, message: dbMessage }));
});

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    // Les tests d'intégration ouvrent la base pour la vérifier de l'extérieur.
    ignores: ["src/db/**", "tests/integration/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [dbClient, dbDrivers].map((regex) => ({
            regex,
            message: dbMessage,
          })),
        },
      ],
      "no-restricted-syntax": ["error", ...dynamicImports],
    },
  },
  globalIgnores([
    ".next/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);
