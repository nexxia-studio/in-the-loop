"use client";

import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { type ComponentProps, useState } from "react";

import { Alert } from "@/components/Alert";
import { Input } from "@/components/ui/input";

export function Field({
  label,
  error,
  hint,
  type,
  ...input
}: ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
  hint?: string;
}) {
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  const errorId = `${input.name}-error`;
  const hintId = `${input.name}-hint`;
  const describedBy = [error && errorId, hint && hintId]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={input.name}>{label}</label>
      <Input
        id={input.name}
        type={secret && shown ? "text" : type}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        // Affiché en clair, le mot de passe ne doit être ni corrigé ni mis en majuscule.
        autoCapitalize={secret ? "none" : undefined}
        spellCheck={secret ? false : undefined}
        {...input}
      />
      {error && <Alert id={errorId}>{error}</Alert>}
      {hint && (
        <p id={hintId} className="text-detail text-foreground-muted">
          {hint}
        </p>
      )}
      {secret && (
        <button
          type="button"
          onClick={() => setShown(!shown)}
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-2 self-start"
        >
          {shown ? (
            <EyeSlashIcon size={20} aria-hidden />
          ) : (
            <EyeIcon size={20} aria-hidden />
          )}
          {shown ? "Masquer" : "Afficher"}
        </button>
      )}
    </div>
  );
}
