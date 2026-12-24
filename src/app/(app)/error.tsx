"use client";

import { Alert } from "@/components/Alert";
import { Button } from "@/components/ui/button";

// Session ou base qui ne répond pas. La barre reste : elle vient du layout, au-dessus.
export default function ErrorScreen({ retry }: { retry: () => void }) {
  return (
    <>
      <div role="alert">
        <Alert>
          {"Cet écran ne s'est pas chargé. Vérifie ton réseau et réessaie."}
        </Alert>
      </div>
      <Button onClick={() => retry()}>Réessayer</Button>
    </>
  );
}
