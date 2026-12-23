import { Suspense } from "react";

import { requireAccount } from "@/auth/require-account";

// Curseurs (DESIGN.md) : VARIANCE 4 · MOTION 2 · DENSITY 5.
export default function SourcesPage() {
  return (
    <Suspense>
      <Sources />
    </Suspense>
  );
}

// La session se lit à la requête ; rien de l'écran ne sort avant le contrôle.
async function Sources() {
  await requireAccount();

  return (
    <main>
      <h1>Sources</h1>
    </main>
  );
}
