// @vitest-environment node
import { inspect } from "node:util";
import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

function errorFor(source: Record<string, string | undefined>): Error {
  try {
    readEnv(source);
  } catch (error) {
    return error as Error;
  }
  throw new Error("readEnv aurait dû échouer");
}

describe("readEnv", () => {
  it("nomme la variable absente sans afficher de valeur", () => {
    const source = { ALLOWED_EMAIL: "valeur-secrete" };

    const error = errorFor(source);

    expect(error.message).toContain("DATABASE_URL");
    expect(inspect(error)).not.toContain("valeur-secrete");
  });

  it.each([
    ["sans format d'adresse", "valeur-secrete"],
    ["d'un autre protocole", "https://user:valeur-secrete@exemple.test/base"],
  ])(
    "nomme la variable mal formée (%s) sans afficher sa valeur",
    (_, value) => {
      const source = { DATABASE_URL: value };

      const error = errorFor(source);

      expect(error.message).toContain("DATABASE_URL");
      expect(inspect(error)).not.toContain("valeur-secrete");
    },
  );

  it.each(["postgres", "postgresql"])(
    "rend une adresse %s valide",
    (protocol) => {
      const url = `${protocol}://user:motdepasse@exemple.test/base?sslmode=require`;

      const env = readEnv({ DATABASE_URL: url });

      expect(env.DATABASE_URL).toBe(url);
    },
  );
});
