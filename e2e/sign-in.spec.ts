import { expect, type Page, test } from "@playwright/test";

// Uniquement des adresses en @example.com : l'app les refuse sans interroger Neon,
// donc aucun essai, aucun code et aucune inscription ne partent d'ici.
const refused =
  "Adresse ou mot de passe incorrect. Réessaie, ou choisis un nouveau mot de passe.";

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/auth/sign-in");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

test("donne le même message pour un mauvais e-mail et un mauvais mot de passe", async ({
  page,
}) => {
  for (const [email, password] of [
    ["inconnu@example.com", "un-mot-de-passe"],
    ["autre@example.com", "faux"],
  ]) {
    await signIn(page, email, password);

    await expect(page.getByRole("main").getByRole("alert")).toHaveText(refused);
    await expect(page.getByLabel("Adresse e-mail")).toHaveValue(email);
    // Envoi en POST : ni adresse ni mot de passe dans l'URL.
    expect(new URL(page.url()).search).toBe("");
  }
});

test("demande les champs manquants sous chacun d'eux", async ({ page }) => {
  await page.goto("/auth/sign-in");

  await page.getByRole("button", { name: "Se connecter" }).click();

  await expect(page.getByText("Écris ton adresse e-mail.")).toBeVisible();
  await expect(page.getByText("Écris ton mot de passe.")).toBeVisible();
  await expect(page.getByLabel("Adresse e-mail")).toBeFocused();
});

test("ne propose ni inscription ni autre fournisseur", async ({ page }) => {
  await page.goto("/auth/sign-in");

  // Dans <main> : les outils de développement de Next ajoutent leurs propres boutons.
  const main = page.getByRole("main");
  await expect(main.getByRole("button")).toHaveText(["Se connecter"]);
  await expect(main.getByRole("link")).toHaveText(["Mot de passe oublié"]);
});

test("mène au code puis refuse un mot de passe court et un code faux", async ({
  page,
}) => {
  await page.goto("/auth/sign-in");
  await page.getByRole("link", { name: "Mot de passe oublié" }).click();
  // La connexion porte le même libellé : attendre le changement d'écran avant de saisir.
  await expect(
    page.getByRole("heading", { name: "Mot de passe oublié" }),
  ).toBeVisible();
  await page.getByLabel("Adresse e-mail").fill("inconnu@example.com");
  await page.getByRole("button", { name: "Recevoir un code" }).click();

  await expect(
    page.getByText(
      "Si cette adresse a un compte, un code vient de partir. Regarde aussi les indésirables.",
    ),
  ).toBeVisible();

  await expect(page.getByLabel("Code reçu par e-mail")).toBeFocused();
  await page.getByLabel("Code reçu par e-mail").fill("000000");
  await page.getByLabel("Nouveau mot de passe").fill("court");
  await page.getByRole("button", { name: "Changer le mot de passe" }).click();
  await expect(page.getByText("Choisis au moins 8 caractères.")).toBeVisible();
  // La saisie reste après une erreur.
  await expect(page.getByLabel("Code reçu par e-mail")).toHaveValue("000000");

  await page.getByLabel("Nouveau mot de passe").fill("assez-long-cette-fois");
  await page.getByRole("button", { name: "Changer le mot de passe" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Code incorrect ou expiré. Demande un nouveau code.",
  );
  expect(new URL(page.url()).search).toBe("");

  await page.getByRole("button", { name: "Demander un nouveau code" }).click();
  await expect(page.getByLabel("Adresse e-mail")).toHaveValue(
    "inconnu@example.com",
  );
});

for (const path of ["/auth/sign-in", "/auth/reset-password"]) {
  test(`garde la zone d'annonce présente quand elle est vide, sur ${path}`, async ({
    page,
  }) => {
    await page.goto(path);

    // Masquée en `display: none`, elle n'annoncerait pas le premier message.
    const zone = page.getByRole("main").locator('[aria-live="polite"]');
    await expect(zone).toBeEmpty();
    await expect(zone).not.toHaveCSS("display", "none");
  });
}

test("prévient quand les autres sessions n'ont pas pu être fermées", async ({
  page,
}) => {
  await page.goto("/auth/sign-in?changed=sessions-ouvertes");

  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Mot de passe changé, mais tes autres sessions n'ont pas pu être fermées. Refais « Mot de passe oublié » plus tard.",
  );
});

// Aucun écran n'a besoin du relais : rien n'est exposé sous /api/auth.
for (const path of [
  "sign-up/email",
  "sign-in/email-otp",
  "sign-in/magic-link",
  "sign-in/email",
  "get-session",
]) {
  test(`répond 404 à /api/auth/${path}`, async ({ request }) => {
    const response = await request.post(`/api/auth/${path}`, {
      data: {},
      maxRedirects: 0,
    });

    expect(response.status()).toBe(404);
  });
}
