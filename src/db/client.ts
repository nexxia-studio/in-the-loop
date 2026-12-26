import "server-only";

import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { readEnv } from "@/env";

const pool = new Pool({ connectionString: readEnv().DATABASE_URL });
// Sans écouteur, une coupure d'une connexion inactive fait tomber le processus.
// Le message seul : pg attache à l'erreur le client, donc ses paramètres de connexion.
pool.on("error", (error) => {
  console.error(`Connexion inactive à la base perdue : ${error.message}`);
});
attachDatabasePool(pool);

export const db = drizzle({ client: pool });
