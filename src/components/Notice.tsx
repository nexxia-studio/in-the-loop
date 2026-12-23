"use client";

import { InfoIcon } from "@phosphor-icons/react";

// Ce qui s'est bien passé : en clair sur le fond, pour ne pas concurrencer le bouton crème.
export function Notice({ children }: { children?: string }) {
  return (
    // La zone reste affichée, même vide : un message qui y apparaît est annoncé. Vide, elle sort
    // du flux pour ne pas ajouter d'espace.
    <div aria-live="polite" className="empty:absolute">
      {children && (
        <p className="flex gap-2">
          <InfoIcon size={24} aria-hidden className="shrink-0" />
          {children}
        </p>
      )}
    </div>
  );
}
