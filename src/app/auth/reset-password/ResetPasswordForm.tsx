"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Alert } from "@/components/Alert";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { Button } from "@/components/ui/button";
import { useFocusOnError } from "@/components/useFocusOnError";

import { resetPassword, type ResetState } from "./actions";

const secondary =
  "inline-flex min-h-11 cursor-pointer items-center self-start underline underline-offset-4";

export function ResetPasswordForm() {
  const initial: ResetState = { step: "email" };
  const [state, action, pending] = useActionState(resetPassword, initial);
  const form = useFocusOnError(state);
  const asking = state.step === "email";

  return (
    <form
      ref={form}
      action={action}
      // React 19 vide le formulaire après chaque action : la saisie doit rester après une erreur.
      onReset={(event) => event.preventDefault()}
      noValidate
      className="flex flex-col gap-4"
    >
      <Notice>{state.notice}</Notice>
      {state.message && (
        <div role="alert">
          <Alert>{state.message}</Alert>
        </div>
      )}
      {asking ? (
        <>
          <Field
            key="email"
            label="Adresse e-mail"
            name="email"
            type="email"
            autoComplete="username"
            required
            defaultValue={state.email}
            error={state.errors?.email}
          />
          <Button
            type="submit"
            name="intent"
            value="request"
            disabled={pending}
            className="mt-2"
          >
            {pending ? "Envoi en cours" : "Recevoir un code"}
          </Button>
          <Link href="/auth/sign-in" className={secondary}>
            Retour à la connexion
          </Link>
        </>
      ) : (
        <>
          <input type="hidden" name="email" value={state.email} />
          {/* L'adresse, pour que le gestionnaire de mots de passe range le nouveau au bon endroit. */}
          <input
            type="email"
            autoComplete="username"
            value={state.email}
            readOnly
            hidden
          />
          <Field
            key="code"
            label="Code reçu par e-mail"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            // Le champ apparaît avec l'étape 2 : le focus y va.
            autoFocus
            required
            error={state.errors?.code}
          />
          <Field
            label="Nouveau mot de passe"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            error={state.errors?.password}
          />
          {/* Premier bouton d'envoi du formulaire : c'est lui que déclenche la touche Entrée. */}
          <Button
            type="submit"
            name="intent"
            value="change"
            disabled={pending}
            className="mt-2"
          >
            {pending ? "Changement en cours" : "Changer le mot de passe"}
          </Button>
          <button
            type="submit"
            name="intent"
            value="restart"
            disabled={pending}
            className={secondary}
          >
            Demander un nouveau code
          </button>
        </>
      )}
    </form>
  );
}
