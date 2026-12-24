// Textes de la spec « UI ». Aucun message du SDK n'atteint l'écran.
export const messages = {
  refused:
    "Adresse ou mot de passe incorrect. Réessaie, ou choisis un nouveau mot de passe.",
  tooMany: "Trop d'essais. Attends quelques minutes avant de réessayer.",
  unreachable:
    "Le service de connexion est indisponible. Réessaie dans quelques minutes.",
  codeSent:
    "Si cette adresse a un compte, un code vient de partir. Regarde aussi les indésirables.",
  sessionsLeftOpen:
    "Mot de passe changé, mais tes autres sessions n'ont pas pu être fermées. Refais « Mot de passe oublié » plus tard.",
  missingCode: "Écris le code reçu par e-mail.",
  wrongCode: "Code incorrect ou expiré. Demande un nouveau code.",
  passwordChanged: "Mot de passe changé. Connecte-toi.",
  missingEmail: "Écris ton adresse e-mail.",
  missingPassword: "Écris ton mot de passe.",
  shortPassword: "Choisis au moins 8 caractères.",
  longPassword: "Choisis 128 caractères au plus.",
};

// Le texte d'une panne ou d'un excès d'essais ; rien pour un simple refus.
export function outage(status: number) {
  if (status === 429) return messages.tooMany;
  if (status >= 500) return messages.unreachable;
}
