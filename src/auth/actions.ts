"use server";

import { redirect } from "next/navigation";

import { auth } from "@/auth/server";
import { clearSessionCookies } from "@/auth/session-cookies";

// Sans requireAccount() : se déconnecter ne lit aucune donnée et reste ouvert à toute session.
export async function signOut() {
  try {
    await auth.signOut();
  } catch {
    // Neon injoignable : la session quitte quand même ce navigateur.
  }
  await clearSessionCookies();
  redirect("/auth/sign-in");
}
