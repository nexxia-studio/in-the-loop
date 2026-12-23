import { expect, test } from "@playwright/test";

// L'écran Sources lui-même est vérifié par src/app/page.test.tsx ; le parcours connecté
// revient avec les écrans de connexion (e2e/sign-in.spec.ts).
for (const path of ["/", "/skills"]) {
  test(`renvoie ${path} vers la connexion sans session`, async ({
    request,
  }) => {
    const response = await request.get(path, { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    const location = new URL(response.headers().location, response.url());
    expect(location.pathname).toBe("/auth/sign-in");
  });
}

test("relaie /api/auth sans exiger de session", async ({ request }) => {
  const response = await request.get("/api/auth/get-session", {
    maxRedirects: 0,
  });

  expect(response.status()).toBe(200);
});
