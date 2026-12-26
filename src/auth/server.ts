import "server-only";

import { createNeonAuth } from "@neon/auth/next/server";

import { limitAuthFetch } from "@/auth/fetch-timeout";
import { authLogger } from "@/auth/logger";
import { readEnv } from "@/env";

const env = readEnv();
limitAuthFetch(env.NEON_AUTH_BASE_URL);

export const auth = createNeonAuth({
  baseUrl: env.NEON_AUTH_BASE_URL,
  // Une session fermée ailleurs reste acceptée tant que ce cache vit (5 minutes par défaut).
  cookies: { secret: env.NEON_AUTH_COOKIE_SECRET, sessionDataTtl: 60 },
  logger: authLogger,
});
