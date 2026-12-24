"use server";

import { redirect } from "next/navigation";
import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";

import { messages, outage } from "@/auth/messages";
import { revokeAllSessions } from "@/auth/revoke-sessions";
import { auth } from "@/auth/server";
import { isAuthServiceDown } from "@/auth/service-down";
import { clearSessionCookies } from "@/auth/session-cookies";
import { readEnv } from "@/env";

export type ResetState = {
  step: "email" | "code";
  email?: string;
  errors?: { email?: string; code?: string; password?: string };
  message?: string;
  notice?: string;
};

type Answer = Promise<{ error: { status: number } | null }>;

// Le SDK type `emailOtp` en `unknown` (plugin absent de son type client). Noms et chemins
// vérifiés sur sa table d'appels : email-otp/send-verification-otp et email-otp/reset-password.
const emailOtp = auth.emailOtp as {
  sendVerificationOtp(args: { email: string; type: "forget-password" }): Answer;
  resetPassword(args: { email: string; otp: string; password: string }): Answer;
};

const address = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email(messages.missingEmail));

const change = z.object({
  email: address,
  // Un code collé garde souvent des espaces.
  code: z
    .string()
    .transform((code) => code.replace(/\s/g, ""))
    .pipe(z.string().min(1, messages.missingCode).max(32, messages.wrongCode)),
  password: z
    .string()
    .min(8, messages.shortPassword)
    .max(128, messages.longPassword),
});

// L'état précédent vient du navigateur : rien n'en est lu, tout est dans le formulaire.
export async function resetPassword(
  _state: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const intent = formData.get("intent");
  const email = String(formData.get("email") ?? "");

  if (intent === "restart") return { step: "email", email };
  if (intent === "change") return changePassword(email, formData);
  if (intent === "have-code") return enterCode(email);
  return requestCode(email);
}

async function requestCode(email: string): Promise<ResetState> {
  const parsed = address.safeParse(email);
  if (!parsed.success) {
    return { step: "email", email, errors: { email: messages.missingEmail } };
  }

  // La sonde passe avant le plancher : elle ne doit pas absorber une partie de sa durée.
  if (await isAuthServiceDown()) {
    return { step: "email", email, message: messages.unreachable };
  }

  // Même réponse quand tout va bien, et une durée plancher qui atténue l'écart sans l'effacer :
  // voir le risque ouvert dans la spec.
  const [message] = await Promise.all([sendCode(parsed.data), wait(800)]);
  if (message) return { step: "email", email, message };

  return { step: "code", email: parsed.data, notice: messages.codeSent };
}

// « J'ai déjà un code » : rien ne part chez Neon, toutes les adresses sont traitées pareil.
function enterCode(email: string): ResetState {
  const parsed = address.safeParse(email);
  if (!parsed.success) {
    return { step: "email", email, errors: { email: messages.missingEmail } };
  }
  return { step: "code", email: parsed.data };
}

async function sendCode(email: string) {
  if (email !== readEnv().ALLOWED_EMAIL) return;

  try {
    const { error } = await emailOtp.sendVerificationOtp({
      email,
      type: "forget-password",
    });
    // Un refus qui n'est pas une panne ne dit rien de l'adresse.
    if (error) return outage(error.status);
  } catch {
    return messages.unreachable;
  }
}

async function changePassword(
  email: string,
  formData: FormData,
): Promise<ResetState> {
  const parsed = change.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      step: "code",
      email,
      errors: {
        code: fieldErrors.code?.[0],
        password: fieldErrors.password?.[0],
      },
    };
  }

  const { code, password } = parsed.data;
  if (await isAuthServiceDown()) {
    return {
      step: "code",
      email: parsed.data.email,
      message: messages.unreachable,
    };
  }
  const [message] = await Promise.all([
    applyCode(parsed.data.email, code, password),
    wait(800),
  ]);
  if (message) {
    // Envoi abandonné ou en panne : Neon a pu appliquer le mot de passe. Un seul essai, qui ne
    // réussit qu'avec le nouveau. Une autre adresse ne reçoit jamais « indisponible » d'ici là.
    const applied =
      message === messages.unreachable &&
      (await tryCloseSessions({ email: parsed.data.email, password }));
    if (!applied) return { step: "code", email: parsed.data.email, message };
    await clearSessionCookies();
    redirect("/auth/sign-in?changed=1");
  }

  const closed = await closeSessions({ email: parsed.data.email, password });
  await clearSessionCookies();
  redirect(`/auth/sign-in?changed=${closed ? "1" : "sessions-ouvertes"}`);
}

function tryCloseSessions(credentials: { email: string; password: string }) {
  return revokeAllSessions(credentials).catch(() => false);
}

// Une session ouverte avant le changement ne doit plus marcher. Deux essais au plus, espacés
// des 10 secondes que Neon demande après un refus pour excès d'essais.
async function closeSessions(credentials: { email: string; password: string }) {
  if (await tryCloseSessions(credentials)) return true;
  await wait(10_000);
  if (await tryCloseSessions(credentials)) return true;
  console.error("Sessions non fermées après un changement de mot de passe.");
  return false;
}

// La réinitialisation par code, et non par lien : elle seule vérifie l'adresse chez Neon.
async function applyCode(email: string, otp: string, password: string) {
  if (email !== readEnv().ALLOWED_EMAIL) return messages.wrongCode;

  try {
    const { error } = await emailOtp.resetPassword({
      email,
      otp,
      password,
    });
    if (error) return outage(error.status) ?? messages.wrongCode;
  } catch {
    return messages.unreachable;
  }
}
