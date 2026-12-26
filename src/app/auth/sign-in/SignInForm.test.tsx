import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { SignInForm } from "./SignInForm";

const signIn = vi.hoisted(() => vi.fn());
vi.mock("./actions", () => ({ signIn }));

// Un envoi retenu, libéré après chaque test : React lie entre elles les transitions en cours.
let release: (state: object) => void = () => {};
beforeEach(() => {
  signIn
    .mockReset()
    .mockImplementation(() => new Promise((done) => (release = done)));
});
afterEach(async () => {
  await act(async () => release({}));
});

const send = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));
  });
};

it("retire les anciennes erreurs de champ pendant un nouvel envoi", async () => {
  signIn.mockResolvedValueOnce({
    email: "pas-une-adresse",
    errors: {
      email: "Écris ton adresse e-mail.",
      password: "Écris ton mot de passe.",
    },
  });
  render(<SignInForm />);
  await send();
  screen.getByText("Écris ton adresse e-mail.");

  await send();

  screen.getByRole("button", { name: "Connexion en cours" });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.queryByText("Écris ton adresse e-mail.")).toBeNull();
  expect(screen.queryByText("Écris ton mot de passe.")).toBeNull();
  const email = screen.getByLabelText("Adresse e-mail");
  expect(email.getAttribute("aria-invalid")).toBeNull();
});

it("retire le message d'erreur pendant un nouvel envoi, et reprend le champ à la réponse", async () => {
  const refusal = { email: "a@exemple.test", message: "Refusé." };
  signIn.mockResolvedValueOnce(refusal);
  render(<SignInForm />);
  await send();

  await send();

  expect(screen.queryByText("Refusé.")).toBeNull();

  await act(async () =>
    release({ errors: { email: "Écris ton adresse e-mail." } }),
  );

  screen.getByText("Écris ton adresse e-mail.");
  expect(document.activeElement).toBe(screen.getByLabelText("Adresse e-mail"));
});
