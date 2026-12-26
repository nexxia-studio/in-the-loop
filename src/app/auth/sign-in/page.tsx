import type { Metadata } from "next";
import Link from "next/link";

import { messages } from "@/auth/messages";
import { isSessionUnverifiable } from "@/auth/service-down";
import { Alert } from "@/components/Alert";
import { Notice } from "@/components/Notice";

import { SignInForm } from "./SignInForm";

export const metadata: Metadata = { title: "Connexion" };

// Curseurs (DESIGN.md) : VARIANCE 4 · MOTION 2 · DENSITY 5.
// Aucune redirection selon la session : un utilisateur refusé par requireAccount() ne peut pas
// boucler. La session n'est interrogée que pour annoncer une panne.
export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ changed?: string }>;
}) {
  const { changed } = await searchParams;
  const down = await isSessionUnverifiable();

  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-6">
      <h1 className="font-display text-screen-title">Connexion</h1>
      <Notice>{changed === "1" ? messages.passwordChanged : undefined}</Notice>
      {changed === "sessions-ouvertes" && (
        <div role="alert">
          <Alert tone="warning">{messages.sessionsLeftOpen}</Alert>
        </div>
      )}
      <SignInForm arrival={down ? messages.unreachable : undefined} />
      <Link
        href="/auth/reset-password"
        className="inline-flex min-h-11 items-center self-start underline underline-offset-4"
      >
        Mot de passe oublié
      </Link>
    </main>
  );
}
