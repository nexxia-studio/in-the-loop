import "server-only";

import { NEON_AUTH_SESSION_COOKIE_NAME } from "@neon/auth/server";
import { cookies } from "next/headers";

import { readEnv } from "@/env";

// Dit à la page de connexion si le renvoi vient d'une panne. Une simple lecture de la session :
// aucun essai de connexion consommé, aucun cookie écrit (Next l'interdit pendant un rendu, et
// `auth.getSession()` peut en écrire). La réponse n'ouvre aucun accès.
export async function isAuthServiceDown() {
  const token = (await cookies()).get(NEON_AUTH_SESSION_COOKIE_NAME)?.value;
  // Sans session, rien n'a pu devenir invérifiable.
  if (!token) return false;

  try {
    const response = await fetch(
      `${readEnv().NEON_AUTH_BASE_URL}/get-session`,
      {
        headers: {
          Cookie: `${NEON_AUTH_SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
        },
        cache: "no-store",
        // Le même délai que le SDK.
        signal: AbortSignal.timeout(3000),
      },
    );
    return response.status >= 500;
  } catch {
    return true;
  }
}
