import type { ComponentProps } from "react";

import { Alert } from "@/components/Alert";
import { Input } from "@/components/ui/input";

export function Field({
  label,
  error,
  ...input
}: ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
}) {
  const errorId = `${input.name}-error`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={input.name}>{label}</label>
      <Input
        id={input.name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...input}
      />
      {error && <Alert id={errorId}>{error}</Alert>}
    </div>
  );
}
