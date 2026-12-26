import { act, fireEvent, render, screen } from "@testing-library/react";
import { startTransition, use, useState } from "react";
import { expect, it, vi } from "vitest";

import ErrorScreen from "./error";

it("dit que l'écran ne s'est pas chargé et propose de réessayer", () => {
  const retry = vi.fn();

  render(<ErrorScreen retry={retry} />);
  fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Chargement impossible",
  );
  expect(screen.getByRole("alert").textContent).toBe(
    "Cet écran ne s'est pas chargé. Réessaie dans un instant.",
  );
  expect(retry).toHaveBeenCalledOnce();
});

it("désactive « Réessayer » pendant le nouvel essai", async () => {
  let finish = () => {};
  const attempt = new Promise<void>((resolve) => {
    finish = resolve;
  });
  // Comme le `retry` de Next : une transition qui attend le nouveau rendu du serveur.
  function Screen() {
    const [pending, setPending] = useState<Promise<void>>();
    if (pending) use(pending);
    return (
      <ErrorScreen retry={() => startTransition(() => setPending(attempt))} />
    );
  }
  render(<Screen />);
  const button = screen.getByRole<HTMLButtonElement>("button", {
    name: "Réessayer",
  });

  await act(async () => {
    fireEvent.click(button);
  });
  expect(button.disabled).toBe(true);

  await act(async () => finish());
  expect(button.disabled).toBe(false);
});
