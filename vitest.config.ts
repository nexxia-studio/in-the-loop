import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    // Testing Library démonte le rendu entre deux tests seulement si afterEach est global.
    globals: true,
    include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.ts"],
  },
});
