import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Field } from "./Field";

const password = () =>
  screen.getByLabelText<HTMLInputElement>("Mot de passe", {
    selector: "input",
  });

describe("Field", () => {
  it("affiche puis masque le mot de passe, sans envoyer le formulaire ni perdre la saisie", () => {
    render(<Field label="Mot de passe" name="password" type="password" />);
    fireEvent.change(password(), { target: { value: "secret-saisi" } });
    const show = screen.getByRole<HTMLButtonElement>("button", {
      name: "Afficher",
    });

    fireEvent.click(show);

    expect(show.type).toBe("button");
    expect(password().type).toBe("text");
    expect(password().value).toBe("secret-saisi");
    fireEvent.click(screen.getByRole("button", { name: "Masquer" }));
    expect(password().type).toBe("password");
  });

  it("ne propose « Afficher » que sur un mot de passe", () => {
    render(<Field label="Adresse e-mail" name="email" type="email" />);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("relie la consigne et l'erreur au champ", () => {
    render(
      <Field
        label="Mot de passe"
        name="password"
        type="password"
        hint="8 caractères au moins."
        error="Choisis au moins 8 caractères."
      />,
    );

    const described = password()
      .getAttribute("aria-describedby")!
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual([
      "Choisis au moins 8 caractères.",
      "8 caractères au moins.",
    ]);
  });
});
