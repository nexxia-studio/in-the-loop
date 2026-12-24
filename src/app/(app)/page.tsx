import type { Metadata } from "next";

import { signOut } from "@/auth/actions";
import { requireAccount } from "@/auth/require-account";
import { EmptyState } from "@/components/EmptyState";

export const metadata: Metadata = { title: "Sources" };

// Curseurs (DESIGN.md) : VARIANCE 4 · MOTION 2 · DENSITY 5.
export default async function SourcesPage() {
  // La session se lit à la requête ; rien de l'écran ne sort avant le contrôle.
  await requireAccount();

  return (
    <>
      <h1 className="font-display text-screen-title">Sources</h1>
      <EmptyState
        message="Aucune source pour l'instant."
        detail="Tu ne peux pas encore en ajouter : c'est la prochaine étape du projet."
      />
      <form action={signOut}>
        <button className="min-h-11 cursor-pointer text-foreground-muted underline underline-offset-4">
          Se déconnecter
        </button>
      </form>
    </>
  );
}
