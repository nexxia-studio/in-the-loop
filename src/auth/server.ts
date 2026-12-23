import "server-only";

import { createNeonAuth } from "@neon/auth/next/server";

import { readEnv } from "@/env";

const env = readEnv();

export const auth = createNeonAuth({
  baseUrl: env.NEON_AUTH_BASE_URL,
  cookies: { secret: env.NEON_AUTH_COOKIE_SECRET },
  // Le texte seul : les détails joints par le SDK reprennent l'hôte et l'erreur brute.
  logger: {
    error: (message) => console.error(message),
    warn: (message) => console.warn(message),
  },
});
