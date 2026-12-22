import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import Page from "./page";

it("affiche l'écran Sources", () => {
  render(<Page />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Sources" }),
  ).toBeDefined();
});
