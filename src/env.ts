import "server-only";

import { z } from "zod";

// Seules les variables lues par le code présent : en ajouter une ici avec son premier lecteur.
const schema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  NEON_AUTH_BASE_URL: z.url({ protocol: /^https$/ }),
  NEON_AUTH_COOKIE_SECRET: z.string().min(32),
  // Normalisée ici : la comparaison ignore la casse et les espaces.
  ALLOWED_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
});

export function readEnv(
  source: Record<string, string | undefined> = process.env,
): z.infer<typeof schema> {
  const result = schema.safeParse(source);

  if (!result.success) {
    // Le message ne reprend que les noms : une valeur peut contenir un mot de passe.
    const names = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(
      `Variable d'environnement absente ou mal formée : ${names.join(", ")}`,
    );
  }

  return result.data;
}
