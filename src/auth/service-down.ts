import "server-only";

import { NEON_AUTH_SESSION_COOKIE_NAME } from "@neon/auth/server";
import { cookies } from "next/headers";

import { AUTH_TIMEOUT_MS } from "@/auth/fetch-timeout";
import { readEnv } from "@/env";

// Avant un envoi, pour toute adresse : en panne, la réponse ne dépend pas d'elle. Les clés
// publiques, sans cookie : cette route ne compte aucun essai, un tiers n'y consomme rien.
export function isAuthServiceDown() {
  return fails(".well-known/jwks.json");
}

// Dit à la page de connexion si le renvoi vient d'une panne. Une simple lecture de la session :
// aucun essai de connexion consommé, aucun cookie écrit (Next l'interdit pendant un rendu, et
// `auth.getSession()` peut en écrire). La réponse n'ouvre aucun accès.
export async function isSessionUnverifiable() {
  const token = (await cookies()).get(NEON_AUTH_SESSION_COOKIE_NAME)?.value;
  // Sans session, rien n'a pu devenir invérifiable.
  if (!token) return false;

  return fails("get-session", {
    Cookie: `${NEON_AUTH_SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
  });
}

// Panne : erreur réseau, délai dépassé ou 5xx. Le journal ne reçoit ni jeton, ni adresse, ni hôte.
async function fails(path: string, headers?: Record<string, string>) {
  try {
    const response = await fetch(`${readEnv().NEON_AUTH_BASE_URL}/${path}`, {
      ...(headers && { headers }),
      cache: "no-store",
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    });
    if (response.status < 500) return false;
    console.error(
      `Service de connexion en erreur sur ${path} : ${response.status}.`,
    );
  } catch {
    console.error(`Service de connexion injoignable sur ${path}.`);
  }
  return true;
}
