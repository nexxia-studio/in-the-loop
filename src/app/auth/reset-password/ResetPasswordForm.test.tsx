import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { ResetPasswordForm } from "./ResetPasswordForm";

// Un envoi qui ne répond jamais : l'écran reste dans son état d'attente.
vi.mock("./actions", () => ({
  resetPassword: () => new Promise(() => {}),
}));

const click = async (name: string) => {
  render(<ResetPasswordForm />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
};

it("annonce l'envoi pendant la demande d'un code", async () => {
  await click("Recevoir un code");

  const button = screen.getByRole<HTMLButtonElement>("button", {
    name: "Envoi en cours",
  });
  expect(button.disabled).toBe(true);
});

it("n'annonce aucun envoi après « J'ai déjà un code »", async () => {
  await click("J'ai déjà un code");

  const button = screen.getByRole<HTMLButtonElement>("button", {
    name: "Recevoir un code",
  });
  expect(button.disabled).toBe(true);
  expect(screen.queryByText("Envoi en cours")).toBeNull();
});
