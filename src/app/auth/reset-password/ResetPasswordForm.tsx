"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Alert } from "@/components/Alert";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { Button } from "@/components/ui/button";
import { useFocusOnError } from "@/components/useFocusOnError";

import { resetPassword, type ResetState } from "./actions";

const secondary =
  "inline-flex min-h-11 cursor-pointer items-center self-start underline underline-offset-4";

const back = (
  <Link href="/auth/sign-in" className={secondary}>
    Retour à la connexion
  </Link>
);

export function ResetPasswordForm() {
  const initial: ResetState = { step: "email" };
  const [state, action, pending] = useActionState(resetPassword, initial);
  const asking = state.step === "email";
  // Le bouton utilisé : « J'ai déjà un code » et « Demander un nouveau code » ne font que changer
  // d'étape, rien ne doit annoncer un envoi ou un changement.
  const [intent, setIntent] = useState<string>();
  // Le champ à reprendre après un envoi. À l'étape 1, l'adresse n'est dans l'état qu'après un
  // envoi : rien ne bouge à l'arrivée.
  const resume = asking
    ? state.email !== undefined && "email"
    : state.message && "code";
  const form = useFocusOnError(state, resume || undefined);
  // Pendant un envoi, les erreurs de la réponse précédente ne valent plus.
  const { message, errors }: Partial<ResetState> = pending ? {} : state;

  return (
    <form
      ref={form}
      action={action}
      onSubmit={(event) => {
        const { submitter } = event.nativeEvent as SubmitEvent;
        setIntent(submitter?.getAttribute("value") ?? undefined);
      }}
      // React 19 vide le formulaire après chaque action : la saisie doit rester après une erreur.
      onReset={(event) => event.preventDefault()}
      noValidate
      className="flex flex-col gap-4"
    >
      {!asking && <p className="wrap-anywhere">Code pour {state.email}</p>}
      <Notice>{state.notice}</Notice>
      {message && (
        <div role="alert">
          <Alert>{message}</Alert>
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
            error={errors?.email}
          />
          <Button
            type="submit"
            name="intent"
            value="request"
            disabled={pending}
            className="mt-2"
          >
            {pending && intent !== "have-code"
              ? "Envoi en cours"
              : "Recevoir un code"}
          </Button>
          <button
            type="submit"
            name="intent"
            value="have-code"
            disabled={pending}
            className={secondary}
          >
            {"J'ai déjà un code"}
          </button>
          {back}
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
            error={errors?.code}
          />
          <Field
            label="Nouveau mot de passe"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            hint="8 caractères au moins."
            error={errors?.password}
          />
          {/* Premier bouton d'envoi du formulaire : c'est lui que déclenche la touche Entrée. */}
          <Button
            type="submit"
            name="intent"
            value="change"
            disabled={pending}
            className="mt-2"
          >
            {pending && intent !== "restart"
              ? "Changement en cours"
              : "Changer le mot de passe"}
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
          {back}
        </>
      )}
    </form>
  );
}
