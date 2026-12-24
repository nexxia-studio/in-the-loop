import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ResetPasswordForm } from "./ResetPasswordForm";

const resetPassword = vi.hoisted(() => vi.fn());
vi.mock("./actions", () => ({ resetPassword }));

// Un envoi retenu : l'écran reste dans son état d'attente. Il est libéré après chaque test, car
// React lie entre elles les transitions en cours : une seule restée ouverte bloque les suivantes.
let release: (state: object) => void = () => {};
beforeEach(() => {
  resetPassword
    .mockReset()
    .mockImplementation(() => new Promise((done) => (release = done)));
});
afterEach(async () => {
  await act(async () => release({ step: "email" }));
});

const press = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
};
const disabled = (name: string) =>
  screen.getByRole<HTMLButtonElement>("button", { name }).disabled;

it("annonce l'envoi pendant la demande d'un code", async () => {
  render(<ResetPasswordForm />);

  await press("Recevoir un code");

  expect(disabled("Envoi en cours")).toBe(true);
});

it("n'annonce aucun envoi après « J'ai déjà un code »", async () => {
  render(<ResetPasswordForm />);

  await press("J'ai déjà un code");

  expect(disabled("Recevoir un code")).toBe(true);
  expect(screen.queryByText("Envoi en cours")).toBeNull();
});

const atStepTwo = async () => {
  resetPassword.mockResolvedValueOnce({
    step: "code",
    email: "antoine@exemple.test",
  });
  render(<ResetPasswordForm />);
  await press("J'ai déjà un code");
};

it("annonce le changement pendant l'envoi du nouveau mot de passe", async () => {
  await atStepTwo();

  await press("Changer le mot de passe");

  expect(disabled("Changement en cours")).toBe(true);
});

it("n'annonce aucun changement après « Demander un nouveau code »", async () => {
  await atStepTwo();

  await press("Demander un nouveau code");

  expect(disabled("Changer le mot de passe")).toBe(true);
  expect(screen.queryByText("Changement en cours")).toBeNull();
});
