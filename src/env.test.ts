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

const complete = {
  DATABASE_URL: "postgres://user:motdepasse@exemple.test/base",
  NEON_AUTH_BASE_URL: "https://auth.exemple.test/base/auth",
  NEON_AUTH_COOKIE_SECRET: "s".repeat(32),
  ALLOWED_EMAIL: "antoine@exemple.test",
};

describe("readEnv", () => {
  it("nomme la variable absente sans afficher de valeur", () => {
    const source = { OTHER: "valeur-secrete" };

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
      const source = { ...complete, DATABASE_URL: value };

      const error = errorFor(source);

      expect(error.message).toContain("DATABASE_URL");
      expect(inspect(error)).not.toContain("valeur-secrete");
    },
  );

  it.each(["postgres", "postgresql"])(
    "rend une adresse %s valide",
    (protocol) => {
      const url = `${protocol}://user:motdepasse@exemple.test/base?sslmode=require`;

      const env = readEnv({ ...complete, DATABASE_URL: url });

      expect(env.DATABASE_URL).toBe(url);
    },
  );

  it.each(Object.keys(complete))("nomme %s quand elle est absente", (name) => {
    const source = { ...complete, [name]: undefined };

    const error = errorFor(source);

    expect(error.message).toBe(
      `Variable d'environnement absente ou mal formée : ${name}`,
    );
  });

  it.each([
    ["NEON_AUTH_BASE_URL", "valeur-secrete"],
    ["NEON_AUTH_COOKIE_SECRET", "valeur-secrete"],
    ["ALLOWED_EMAIL", "valeur-secrete"],
  ])("refuse %s mal formée sans afficher sa valeur", (name, value) => {
    const source = { ...complete, [name]: value };

    const error = errorFor(source);

    expect(error.message).toContain(name);
    expect(inspect(error)).not.toContain("valeur-secrete");
  });

  it("rend l'adresse admise sans espaces et en minuscules", () => {
    const source = { ...complete, ALLOWED_EMAIL: "  Antoine@Exemple.TEST " };

    const env = readEnv(source);

    expect(env.ALLOWED_EMAIL).toBe("antoine@exemple.test");
  });
});
