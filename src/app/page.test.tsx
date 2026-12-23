import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Page from "./page";

const requireAccount = vi.hoisted(() => vi.fn());
vi.mock("@/auth/require-account", () => ({ requireAccount }));
vi.mock("@/auth/actions", () => ({ signOut: vi.fn() }));

describe("écran Sources", () => {
  beforeEach(() => {
    requireAccount.mockReset();
  });

  it("affiche l'écran Sources au compte admis", async () => {
    requireAccount.mockResolvedValue({ id: "account-1" });

    render(await Page());

    expect(
      screen.getByRole("heading", { level: 1, name: "Sources" }),
    ).toBeDefined();
  });

  it("propose de se déconnecter", async () => {
    requireAccount.mockResolvedValue({ id: "account-1" });

    render(await Page());

    expect(
      screen.getByRole("button", { name: "Se déconnecter" }),
    ).toBeDefined();
  });

  it("n'affiche rien de l'écran quand l'accès est refusé", async () => {
    requireAccount.mockRejectedValue(new Error("refus"));

    const page = Promise.resolve(Page());

    await expect(page).rejects.toThrow("refus");
  });
});
