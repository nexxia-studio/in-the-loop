"use client";

import { useTransition } from "react";

import { Alert } from "@/components/Alert";
import { Button } from "@/components/ui/button";

// Base qui ne répond pas. Une panne de Neon Auth ne vient pas ici : elle renvoie à la connexion.
// La barre reste : elle vient du layout, au-dessus.
export default function ErrorScreen({ retry }: { retry: () => void }) {
  // Le bouton reste désactivé tant que le nouvel essai n'est pas rendu.
  const [pending, startTransition] = useTransition();

  return (
    <>
      <div role="alert">
        <Alert>
          {"Cet écran ne s'est pas chargé. Vérifie ton réseau et réessaie."}
        </Alert>
      </div>
      <Button disabled={pending} onClick={() => startTransition(() => retry())}>
        Réessayer
      </Button>
    </>
  );
}
