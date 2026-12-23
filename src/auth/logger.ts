import "server-only";

// Le texte seul : les détails joints par le SDK reprennent l'hôte et l'erreur brute.
export const authLogger = {
  error: (message: string) => console.error(message),
  warn: (message: string) => console.warn(message),
};
