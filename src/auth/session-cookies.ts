import "server-only";

import {
  NEON_AUTH_SESSION_COOKIE_NAME,
  NEON_AUTH_SESSION_DATA_COOKIE_NAME,
} from "@neon/auth/server";
import { cookies } from "next/headers";

// Retire la session de ce navigateur, que Neon ait répondu ou non. `secure` est obligatoire :
// sans lui le navigateur ignore la suppression d'un cookie `__Secure-`.
export async function clearSessionCookies() {
  const store = await cookies();
  for (const name of [
    NEON_AUTH_SESSION_COOKIE_NAME,
    NEON_AUTH_SESSION_DATA_COOKIE_NAME,
  ]) {
    store.set(name, "", {
      maxAge: 0,
      path: "/",
      secure: true,
      httpOnly: true,
      sameSite: "lax",
    });
  }
}
