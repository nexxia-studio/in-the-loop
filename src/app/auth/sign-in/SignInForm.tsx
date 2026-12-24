"use client";

import { useActionState } from "react";

import { Alert } from "@/components/Alert";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { useFocusOnError } from "@/components/useFocusOnError";

import { signIn, type SignInState } from "./actions";

// `arrival` : le message déjà dû à l'affichage, remplacé par la réponse du premier envoi.
export function SignInForm({ arrival }: { arrival?: string }) {
  const initial: SignInState = { message: arrival };
  const [state, action, pending] = useActionState(signIn, initial);
  // Seule la réponse à un envoi porte l'adresse : à l'arrivée, le focus ne bouge pas.
  const refused = state.email !== undefined && state.message;
  const form = useFocusOnError(state, refused ? "password" : undefined);

  return (
    // noValidate : les textes d'erreur sont ceux de la spec, pas les bulles du navigateur.
    <form
      ref={form}
      action={action}
      // React 19 vide le formulaire après chaque action : la saisie doit rester après une erreur.
      onReset={(event) => event.preventDefault()}
      noValidate
      className="flex flex-col gap-4"
    >
      {state.message && (
        <div role="alert">
          <Alert>{state.message}</Alert>
        </div>
      )}
      <Field
        label="Adresse e-mail"
        name="email"
        type="email"
        autoComplete="username"
        required
        defaultValue={state.email}
        error={state.errors?.email}
      />
      <Field
        label="Mot de passe"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.errors?.password}
      />
      <Button type="submit" disabled={pending} className="mt-2">
        {pending ? "Connexion en cours" : "Se connecter"}
      </Button>
    </form>
  );
}
