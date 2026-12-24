import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  // `pnpm test:integration` : les seuls tests qui touchent la base. `pnpm test` n'en ouvre aucune.
  const integration = mode === "integration";

  // Une variable déjà posée dans le shell l'emporte sur le fichier, comme dans drizzle.config.ts.
  if (integration && existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  }

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
        // Next résout `server-only` à la compilation ; Vitest a besoin du module vide qu'il embarque.
        "server-only": fileURLToPath(
          new URL(
            "./node_modules/next/dist/compiled/server-only/empty.js",
            import.meta.url,
          ),
        ),
      },
    },
    test: {
      environment: integration ? "node" : "jsdom",
      // Refuse une base sans la marque de test avant la première écriture de chaque fichier.
      setupFiles: integration ? ["tests/integration/setup.ts"] : [],
      // Transformé par Vite : sinon son import de `next/headers` ne se résout pas, ni ne se remplace.
      server: { deps: { inline: ["@neon/auth"] } },
      // Testing Library démonte le rendu entre deux tests seulement si afterEach est global.
      globals: true,
      include: integration
        ? ["tests/integration/**/*.test.ts"]
        : ["src/**/*.test.{ts,tsx}", "tests/**/*.test.ts"],
      exclude: integration
        ? configDefaults.exclude
        : [...configDefaults.exclude, "tests/integration/**"],
    },
  };
});
