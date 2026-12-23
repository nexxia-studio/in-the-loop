import "server-only";

import { createNeonAuth } from "@neon/auth/next/server";

import { authLogger } from "@/auth/logger";
import { readEnv } from "@/env";

const env = readEnv();

export const auth = createNeonAuth({
  baseUrl: env.NEON_AUTH_BASE_URL,
  cookies: { secret: env.NEON_AUTH_COOKIE_SECRET },
  logger: authLogger,
});
