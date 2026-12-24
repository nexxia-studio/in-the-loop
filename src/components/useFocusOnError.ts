import { useEffect, useRef } from "react";

// Après un envoi refusé, le focus revient dans le formulaire : au premier champ en erreur, sinon
// au champ `field`. Sans cela il reste sur `body`, le bouton ayant été désactivé.
export function useFocusOnError(state: object, field?: string) {
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const invalid = form.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"]',
    );
    const fallback = field
      ? form.current?.querySelector<HTMLElement>(`[name="${field}"]`)
      : undefined;
    (invalid ?? fallback)?.focus();
    // `state` est neuf à chaque réponse : deux refus identiques replacent aussi le focus.
  }, [state, field]);

  return form;
}
