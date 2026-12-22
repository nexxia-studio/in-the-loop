import type { ComponentProps } from "react";

// 16 px : en dessous, iOS zoome à la saisie.
export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`h-12 w-full rounded-control border border-control-border bg-field px-3 text-body text-foreground placeholder:text-foreground-muted disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}
