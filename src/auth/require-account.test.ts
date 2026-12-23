// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { requireAccount } from "./require-account";

// La session vient de Neon et le compte de la base : les deux seules frontières remplacées.
const getSession = vi.hoisted(() => vi.fn());
const findOrCreateAccount = vi.hoisted(() => vi.fn());
vi.mock("@/auth/server", () => ({ auth: { getSession } }));
vi.mock("@/db/accounts", () => ({ findOrCreateAccount }));

const session = (email: string) => ({
  data: {
    user: { id: "user-1", email, emailVerified: true },
    session: { id: "session-1" },
  },
  error: null,
});

// redirect() de Next interrompt en levant une erreur qui porte la destination.
const refusal = { digest: expect.stringContaining(";/auth/sign-in;") };

describe("requireAccount", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "Antoine@Exemple.test");
    getSession.mockReset();
    findOrCreateAccount.mockReset();
  });

  it("refuse une adresse non admise sans créer de compte", async () => {
    getSession.mockResolvedValue(session("intrus@exemple.test"));

    const access = requireAccount();

    await expect(access).rejects.toMatchObject(refusal);
    expect(findOrCreateAccount).not.toHaveBeenCalled();
  });

  it.each([false, undefined, "true"])(
    "refuse l'adresse admise non vérifiée sans créer de compte (%s)",
    async (emailVerified) => {
      getSession.mockResolvedValue({
        ...session("antoine@exemple.test"),
        data: {
          user: { id: "user-1", email: "antoine@exemple.test", emailVerified },
        },
      });

      const access = requireAccount();

      await expect(access).rejects.toMatchObject(refusal);
      expect(findOrCreateAccount).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["sans session", { data: null, error: null }],
    ["quand la session est vide", { data: { user: null }, error: null }],
    [
      "quand la session est en erreur",
      { ...session("antoine@exemple.test"), error: { status: 502 } },
    ],
  ])("refuse %s sans créer de compte", async (_, result) => {
    getSession.mockResolvedValue(result);

    const access = requireAccount();

    await expect(access).rejects.toMatchObject(refusal);
    expect(findOrCreateAccount).not.toHaveBeenCalled();
  });

  it("rend le compte de l'adresse admise, sans tenir compte de la casse ni des espaces", async () => {
    getSession.mockResolvedValue(session(" ANTOINE@exemple.TEST "));
    findOrCreateAccount.mockResolvedValue({ id: "account-1" });

    const account = await requireAccount();

    expect(account).toEqual({ id: "account-1" });
    expect(findOrCreateAccount).toHaveBeenCalledWith({
      authUserId: "user-1",
      email: "antoine@exemple.test",
    });
  });
});
