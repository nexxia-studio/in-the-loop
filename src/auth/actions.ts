"use server";

import { redirect } from "next/navigation";

import { auth } from "@/auth/server";
import { clearSessionCookies } from "@/auth/session-cookies";

// Sans requireAccount() : se déconnecter ne lit aucune donnée et reste ouvert à toute session.
export async function signOut() {
  if (!(await closeSession()) && !(await closeSession())) {
    console.error("Session non fermée chez Neon.");
  }
  // La session quitte ce navigateur, que Neon ait répondu ou non.
  await clearSessionCookies();
  redirect("/auth/sign-in");
}

// Le SDK rend un refus sans lever : `error` est à lire.
async function closeSession() {
  try {
    const { error } = await auth.signOut();
    return !error;
  } catch {
    return false;
  }
}
