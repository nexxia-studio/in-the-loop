import type { Viewport } from "next";

import { Dock } from "@/components/Dock";

// Sans « cover », iOS rend des env(safe-area-inset-*) à zéro.
export const viewport: Viewport = { viewportFit: "cover" };

// Aucun contrôle d'accès ici : un layout ne protège pas ses pages, chacune appelle requireAccount().
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="clear-dock lg:pb-0 lg:pl-56">
        <main className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-6 lg:mx-0">
          {children}
        </main>
      </div>
      <Dock />
    </>
  );
}
