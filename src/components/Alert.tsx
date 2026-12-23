"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";

// Erreur : bloc crème opaque, avec une icône et un mot (DESIGN.md).
export function Alert({ id, children }: { id?: string; children: string }) {
  return (
    <p
      id={id}
      className="flex gap-2 rounded-control bg-cream p-3 text-detail text-error"
    >
      <WarningCircleIcon size={20} aria-hidden className="shrink-0" />
      {children}
    </p>
  );
}
