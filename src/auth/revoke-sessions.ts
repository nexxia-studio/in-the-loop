import "server-only";

import {
  createAuthServer,
  resolveNeonAuthLogging,
} from "@neon/auth/server";
import { headers } from "next/headers";

import { limitAuthFetch } from "@/auth/fetch-timeout";
import { authLogger } from "@/auth/logger";
import { readEnv } from "@/env";

// Ferme toutes les sessions après un changement de mot de passe. L'instance Next lit les cookies
// de la requête : celle-ci garde les siens en mémoire, pour agir avec la session qu'elle ouvre.
export async function revokeAllSessions(credentials: {
  email: string;
  password: string;
}) {
  const env = readEnv();
  limitAuthFetch(env.NEON_AUTH_BASE_URL);
  const origin = (await headers()).get("origin") ?? "";
  const jar = new Map<string, string>();
  const server = createAuthServer({
    baseUrl: env.NEON_AUTH_BASE_URL,
    cookieSecret: env.NEON_AUTH_COOKIE_SECRET,
    log: resolveNeonAuthLogging({ logger: authLogger }),
    context: () => ({
      getCookies: () =>
        [...jar].map(([name, value]) => `${name}=${value}`).join("; "),
      setCookie: (name, value) => {
        jar.set(name, encodeURIComponent(value));
      },
      getHeader: () => null,
      getOrigin: () => origin,
      getFramework: () => "nextjs",
    }),
  });

  const signIn = await server.signIn.email(credentials);
  if (signIn.error) return false;
  const { error } = await server.revokeSessions();
  return !error;
}
