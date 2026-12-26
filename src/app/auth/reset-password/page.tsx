import type { Metadata } from "next";

import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata: Metadata = { title: "Mot de passe oublié" };

// Curseurs (DESIGN.md) : VARIANCE 4 · MOTION 2 · DENSITY 5.
export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-6">
      <h1 className="font-display text-screen-title">Mot de passe oublié</h1>
      <ResetPasswordForm />
    </main>
  );
}
