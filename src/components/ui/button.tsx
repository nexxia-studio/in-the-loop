import type { ComponentProps } from "react";

// Bouton principal : un seul par écran (DESIGN.md).
export function Button({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      className={`inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-control bg-cream px-4 font-semibold text-button-ink disabled:cursor-default disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}
