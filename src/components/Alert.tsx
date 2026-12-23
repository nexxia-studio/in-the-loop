"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";

// Erreur ou attention : bloc crème opaque, avec une icône et un mot (DESIGN.md).
export function Alert({
  id,
  tone = "error",
  children,
}: {
  id?: string;
  tone?: "error" | "warning";
  children: string;
}) {
  return (
    <p
      id={id}
      className={`flex gap-2 rounded-control bg-cream p-3 text-detail ${tone === "error" ? "text-error" : "text-warning"}`}
    >
      <WarningCircleIcon size={20} aria-hidden className="shrink-0" />
      {children}
    </p>
  );
}
