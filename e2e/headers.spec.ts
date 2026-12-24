import { expect, test } from "@playwright/test";

// Une page, le renvoi du proxy et une adresse inconnue.
for (const path of ["/auth/sign-in", "/", "/api/auth/get-session"]) {
  test(`pose les en-têtes de sécurité sur ${path}`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });

    expect(response.headers()).toMatchObject({
      "content-security-policy": "frame-ancestors 'none'",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    });
  });
}
