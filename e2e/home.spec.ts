import { expect, test } from "@playwright/test";

// L'écran Sources lui-même est vérifié par src/app/(app)/page.test.tsx. Aucun e2e ne se connecte :
// il faudrait l'adresse admise et son mot de passe.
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
