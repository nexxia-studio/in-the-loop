import "server-only";

import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { readEnv } from "@/env";

const pool = new Pool({ connectionString: readEnv().DATABASE_URL });
attachDatabasePool(pool);

export const db = drizzle({ client: pool });
