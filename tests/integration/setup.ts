// Chargé par Vitest avant chaque fichier d'intégration (voir vitest.config.ts) :
// une erreur ici empêche les tests du fichier de tourner, donc toute écriture.
import { Client } from "pg";

// Commentaire posé à la main sur la base de la branche de test, jamais en production.
const MARK = "in-the-loop:test-database";

// Ouvre une connexion et la rend seulement si sa base porte la marque.
// Les messages nomment la variable, sans hôte ni cause : ils peuvent finir dans un journal.
export async function openTestDatabase(
  name: string,
  url: string | undefined,
): Promise<Client> {
  if (!url) throw new Error(`${name} absente.`);

  let client: Client;
  try {
    client = new Client({ connectionString: url });
    // Sans écouteur, une coupure ferait tomber le processus avec l'erreur brute.
    client.on("error", () => {});
    await client.connect();
  } catch {
    throw new Error(`${name} : connexion impossible.`);
  }

  let mark: unknown;
  try {
    const { rows } = await client.query(
      `select shobj_description(oid, 'pg_database') as mark
       from pg_database where datname = current_database()`,
    );
    mark = rows[0]?.mark;
  } catch {
    await client.end().catch(() => {});
    throw new Error(`${name} : marque de la base illisible.`);
  }

  if (mark !== MARK) {
    await client.end();
    throw new Error(`${name} : base non marquée comme base de test.`);
  }
  return client;
}

// L'adresse du propriétaire reste ici : le code testé ne la voit pas dans son environnement.
const ownerUrl = process.env.DATABASE_URL_UNPOOLED;
delete process.env.DATABASE_URL_UNPOOLED;

export const openApp = () =>
  openTestDatabase("DATABASE_URL", process.env.DATABASE_URL);

export const openOwner = () =>
  openTestDatabase("DATABASE_URL_UNPOOLED", ownerUrl);

// Les deux adresses sont vérifiées avant la première requête des tests.
await (await openApp()).end();
await (await openOwner()).end();
