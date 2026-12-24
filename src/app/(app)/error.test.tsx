import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import ErrorScreen from "./error";

it("dit que l'écran ne s'est pas chargé et propose de réessayer", () => {
  const retry = vi.fn();

  render(<ErrorScreen retry={retry} />);
  fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));

  expect(screen.getByRole("alert").textContent).toBe(
    "Cet écran ne s'est pas chargé. Vérifie ton réseau et réessaie.",
  );
  expect(retry).toHaveBeenCalledOnce();
});
