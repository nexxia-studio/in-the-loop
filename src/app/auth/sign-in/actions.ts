"use server";

import { redirect } from "next/navigation";
import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";

import { messages, outage } from "@/auth/messages";
import { auth } from "@/auth/server";
import { isAuthServiceDown } from "@/auth/service-down";
import { clearSessionCookies } from "@/auth/session-cookies";
import { readEnv } from "@/env";

export type SignInState = {
  email?: string;
  errors?: { email?: string; password?: string };
  message?: string;
};

const schema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email(messages.missingEmail)),
  password: z.string().min(1, messages.missingPassword),
});

export async function signIn(
  _state: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      email,
      errors: {
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      },
    };
  }

  // Sonde avant le plancher, et avant tout refus : en panne, personne ne lit « incorrect ».
  if (await isAuthServiceDown()) {
    return { email, message: messages.unreachable };
  }

  // Durée plancher : atténue l'écart de temps avec l'adresse admise, sans l'effacer.
  const [message] = await Promise.all([attempt(parsed.data), wait(800)]);
  if (message) return { email, message };

  // Destination fixe : aucune adresse de retour n'est lue.
  redirect("/");
}

// Rend le message de refus, ou rien quand la session est ouverte.
async function attempt(credentials: z.infer<typeof schema>) {
  // Une autre adresse ne part pas chez Neon : un tiers n'y consomme pas les essais d'Antoine,
  // dont les appels partent tous de la même adresse IP, celle du serveur.
  if (credentials.email !== readEnv().ALLOWED_EMAIL) return messages.refused;
  // Aucun mot de passe posé ici ne dépasse 128 caractères : rien de plus long ne part.
  if (credentials.password.length > 128) return messages.refused;

  try {
    const { data, error } = await auth.signIn.email(credentials);
    if (error) return outage(error.status) ?? messages.refused;
    if (data.user.emailVerified !== true) {
      await clearSessionCookies();
      return messages.refused;
    }
  } catch {
    return messages.unreachable;
  }
}
