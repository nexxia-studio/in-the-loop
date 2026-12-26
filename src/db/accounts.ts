import "server-only";

import { eq } from "drizzle-orm";

import { db } from "./client";
import { account } from "./schema";

// Seule fonction de src/db qui ne reçoit pas un compte : elle le résout.
// `user` vient de la session vérifiée (requireAccount), jamais du client.
export async function findOrCreateAccount(user: {
  authUserId: string;
  email: string;
}) {
  const find = () =>
    db.select().from(account).where(eq(account.authUserId, user.authUserId));

  try {
    const [found] = await find();
    if (found) return found;

    // Deux premières connexions à la fois : la seconde n'insère rien, puis relit.
    await db
      .insert(account)
      .values(user)
      .onConflictDoNothing({ target: account.authUserId });
    const [created] = await find();
    return created;
  } catch (error) {
    // Sans message ni cause : ils reprennent les paramètres, dont l'adresse e-mail.
    const { cause } = error as { cause?: { code?: string } };
    const code = cause?.code ?? "inconnu";
    throw new Error(`Compte illisible dans la base (code ${code}).`);
  }
}
