import { useEffect, useRef } from "react";

// Après un envoi refusé, le focus va au premier champ en erreur.
export function useFocusOnError(state: object) {
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    form.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [state]);

  return form;
}
