import { expect, test } from "@playwright/test";

test("ouvre l'app sur l'écran Sources", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Sources" }),
  ).toBeVisible();
});
