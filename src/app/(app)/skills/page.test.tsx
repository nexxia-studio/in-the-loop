import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import Page, { metadata } from "./page";

vi.mock("@/auth/require-account", () => ({ requireAccount: vi.fn() }));

it("affiche le titre et l'état vide de Skills", async () => {
  render(await Page());

  expect(
    screen.getByRole("heading", { level: 1, name: "Skills" }),
  ).toBeDefined();
  expect(screen.getByText("Aucun skill suivi pour l'instant.")).toBeDefined();
  expect(
    screen.getByText(
      "Chaque skill affichera ici le nombre de sources à greffer.",
    ),
  ).toBeDefined();
  expect(screen.queryByRole("button")).toBeNull();
  expect(metadata.title).toBe("Skills");
});
