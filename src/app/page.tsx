import { signOut } from "@/auth/actions";
import { requireAccount } from "@/auth/require-account";

// Curseurs (DESIGN.md) : VARIANCE 4 · MOTION 2 · DENSITY 5.
export default async function SourcesPage() {
  // La session se lit à la requête ; rien de l'écran ne sort avant le contrôle.
  await requireAccount();

  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-6">
      <h1 className="font-display text-screen-title">Sources</h1>
      <form action={signOut}>
        <button className="min-h-11 cursor-pointer text-foreground-muted underline underline-offset-4">
          Se déconnecter
        </button>
      </form>
    </main>
  );
}
