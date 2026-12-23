// @vitest-environment node
import { renderToReadableStream } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Page from "./page";

const requireAccount = vi.hoisted(() => vi.fn());
vi.mock("@/auth/require-account", () => ({ requireAccount }));

// Rendu serveur complet : le composant sous Suspense est asynchrone.
async function renderPage() {
  const stream = await renderToReadableStream(<Page />, { onError: () => {} });
  await stream.allReady;
  return new Response(stream).text();
}

describe("écran Sources", () => {
  beforeEach(() => {
    requireAccount.mockReset();
  });

  it("affiche l'écran Sources au compte admis", async () => {
    requireAccount.mockResolvedValue({ id: "account-1" });

    const html = await renderPage();

    expect(html).toContain("<h1>Sources</h1>");
  });

  it("n'affiche rien de l'écran quand l'accès est refusé", async () => {
    requireAccount.mockRejectedValue(new Error("refus"));

    const html = await renderPage();

    expect(html).not.toContain("<h1>Sources");
  });
});
