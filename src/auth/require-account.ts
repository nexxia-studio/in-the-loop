import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth/server";
import { findOrCreateAccount } from "@/db/accounts";
import { readEnv } from "@/env";

// La seule porte vers les données : à appeler dans chaque page et chaque action serveur.
export async function requireAccount() {
  const { data, error } = await auth.getSession();
  const user = data?.user;
  const email = user?.email.trim().toLowerCase();

  if (error || !user || email !== readEnv().ALLOWED_EMAIL) {
    redirect("/auth/sign-in");
  }

  return findOrCreateAccount({ authUserId: user.id, email });
}
