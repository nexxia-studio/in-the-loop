import type { Metadata } from "next";

import { requireAccount } from "@/auth/require-account";
import { EmptyState } from "@/components/EmptyState";

export const metadata: Metadata = { title: "Skills" };

// Curseurs (DESIGN.md) : VARIANCE 4 · MOTION 2 · DENSITY 5.
export default async function SkillsPage() {
  await requireAccount();

  return (
    <>
      <h1 className="font-display text-screen-title">Skills</h1>
      <EmptyState
        message="Aucun skill suivi pour l'instant."
        detail="Chaque skill affichera ici le nombre de sources à greffer."
      />
    </>
  );
}
