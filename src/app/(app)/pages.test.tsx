// @vitest-environment node
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it, vi } from "vitest";

const requireAccount = vi.hoisted(() => vi.fn());
vi.mock("@/auth/require-account", () => ({ requireAccount }));
vi.mock("@/auth/actions", () => ({ signOut: vi.fn() }));

// Un layout ne protège pas ses pages : chacune appelle requireAccount() elle-même.
// Les pages sont trouvées sur le disque, une nouvelle est donc vérifiée d'office.
const root = new URL("./", import.meta.url);
const pages = readdirSync(root, { recursive: true, encoding: "utf8" }).filter(
  (file) => /(^|\/)page\.tsx$/.test(file),
);

it("trouve les pages de l'app", () => {
  expect(pages).toEqual(
    expect.arrayContaining(["page.tsx", "skills/page.tsx"]),
  );
});

it.each(pages)("%s refuse l'accès avant tout affichage", async (file) => {
  requireAccount.mockReset().mockRejectedValue(new Error("refus"));
  const { default: Page } = await import(
    /* @vite-ignore */ fileURLToPath(new URL(file, root))
  );

  await expect(Promise.resolve().then(() => Page({}))).rejects.toThrow("refus");
});
