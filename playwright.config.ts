import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3000";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  use: { baseURL },
  projects: [
    {
      name: "mobile",
      // La spec joue les scénarios à 390 px.
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    command: "pnpm dev",
    // Le port et non une adresse : sans session, `/` redirige vers la connexion.
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});
