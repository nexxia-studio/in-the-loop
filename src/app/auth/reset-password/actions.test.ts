// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetPassword } from "./actions";

const sendCode = vi.hoisted(() => vi.fn());
const changePassword = vi.hoisted(() => vi.fn());
const revokeAllSessions = vi.hoisted(() => vi.fn());
const clearSessionCookies = vi.hoisted(() => vi.fn());
// La sonde de disponibilité passe par `fetch`, pas par le SDK.
const probe = vi.fn();
vi.mock("@/auth/server", () => ({
  auth: {
    emailOtp: {
      sendVerificationOtp: sendCode,
      resetPassword: changePassword,
    },
  },
}));
vi.mock("@/auth/revoke-sessions", () => ({ revokeAllSessions }));
vi.mock("@/auth/session-cookies", () => ({ clearSessionCookies }));
const wait = vi.hoisted(() => vi.fn(async (ms: number) => void ms));
vi.mock("node:timers/promises", () => ({ setTimeout: wait }));

const sent =
  "Si cette adresse a un compte, un code vient de partir. Regarde aussi les indésirables.";
const wrongCode = "Code incorrect ou expiré. Demande un nouveau code.";
const tooMany = "Trop d'essais. Attends quelques minutes avant de réessayer.";
const unreachable =
  "Le service de connexion est indisponible. Réessaie dans quelques minutes.";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};
const request = (email: string) => form({ intent: "request", email });
const change = (email: string, code: string, password: string) =>
  form({ intent: "change", email, code, password });
const start = { step: "email" } as const;
const ok = { data: { success: true }, error: null };
const rejected = (status: number) => ({ data: null, error: { status } });

describe("resetPassword", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://app:factice@127.0.0.1:1/factice");
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.exemple.test");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "s".repeat(32));
    vi.stubEnv("ALLOWED_EMAIL", "antoine@exemple.test");
    sendCode.mockReset().mockResolvedValue(ok);
    changePassword.mockReset().mockResolvedValue(ok);
    revokeAllSessions.mockReset().mockResolvedValue(true);
    clearSessionCookies.mockReset();
    probe.mockReset().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", probe);
    vi.spyOn(console, "error").mockImplementation(() => {});
    wait.mockClear();
  });

  it("répond pareil que l'adresse soit admise ou non, et n'envoie un code qu'à l'admise", async () => {
    const known = await resetPassword(start, request("antoine@exemple.test"));
    const unknown = await resetPassword(start, request("intrus@exemple.test"));

    expect(known).toEqual({
      step: "code",
      email: "antoine@exemple.test",
      notice: sent,
    });
    expect(unknown).toEqual({
      step: "code",
      email: "intrus@exemple.test",
      notice: sent,
    });
    expect(sendCode.mock.calls).toEqual([
      [{ email: "antoine@exemple.test", type: "forget-password" }],
    ]);
  });

  it("garde la même réponse quand Neon refuse l'envoi sans panne", async () => {
    sendCode.mockResolvedValue(rejected(400));

    const result = await resetPassword(start, request("antoine@exemple.test"));

    expect(result.notice).toBe(sent);
  });

  it.each([
    [429, tooMany],
    [503, unreachable],
  ])("reste à l'étape 1 sur une erreur %s", async (status, message) => {
    sendCode.mockResolvedValue(rejected(status));

    const result = await resetPassword(start, request("antoine@exemple.test"));

    expect(result).toEqual({
      step: "email",
      email: "antoine@exemple.test",
      message,
    });
  });

  it.each(["antoine@exemple.test", "intrus@exemple.test"])(
    "passe à l'étape 2 sans envoyer de code ni interroger Neon (%s)",
    async (email) => {
      const result = await resetPassword(
        start,
        form({ intent: "have-code", email: ` ${email.toUpperCase()} ` }),
      );

      expect(result).toEqual({ step: "code", email });
      expect(sendCode).not.toHaveBeenCalled();
      expect(changePassword).not.toHaveBeenCalled();
    },
  );

  it("demande une adresse bien formée avant de passer à l'étape 2", async () => {
    const result = await resetPassword(
      start,
      form({ intent: "have-code", email: "rien" }),
    );

    expect(result).toEqual({
      step: "email",
      email: "rien",
      errors: { email: "Écris ton adresse e-mail." },
    });
  });

  it.each(["", "   "])(
    "demande le code quand il est laissé vide (« %s »), sans appeler Neon",
    async (code) => {
      const result = await resetPassword(
        start,
        change("antoine@exemple.test", code, "assez-long"),
      );

      expect(result.errors).toEqual({
        code: "Écris le code reçu par e-mail.",
      });
      expect(changePassword).not.toHaveBeenCalled();
    },
  );

  it("demande une adresse bien formée", async () => {
    const result = await resetPassword(start, request("rien"));

    expect(result.errors).toEqual({ email: "Écris ton adresse e-mail." });
  });

  it("change le mot de passe par le code, ferme les sessions et revient à la connexion", async () => {
    const result = resetPassword(
      start,
      change("antoine@exemple.test", " 123 456 ", "assez-long"),
    );

    await expect(result).rejects.toMatchObject({
      digest: expect.stringContaining(";/auth/sign-in?changed=1;"),
    });
    expect(changePassword).toHaveBeenCalledWith({
      email: "antoine@exemple.test",
      otp: "123456",
      password: "assez-long",
    });
    expect(revokeAllSessions).toHaveBeenCalledWith({
      email: "antoine@exemple.test",
      password: "assez-long",
    });
    expect(clearSessionCookies).toHaveBeenCalled();
  });

  it("refuse un mot de passe de moins de 8 caractères sans appeler Neon", async () => {
    const result = await resetPassword(
      start,
      change("antoine@exemple.test", "123456", "court"),
    );

    expect(result.errors).toEqual({
      password: "Choisis au moins 8 caractères.",
    });
    expect(changePassword).not.toHaveBeenCalled();
  });

  it.each([
    ["un code refusé", "antoine@exemple.test", rejected(400), wrongCode],
    ["une adresse non admise", "intrus@exemple.test", ok, wrongCode],
    ["trop d'essais", "antoine@exemple.test", rejected(429), tooMany],
  ])("reste à l'étape 2 sur %s", async (_, email, answer, message) => {
    changePassword.mockResolvedValue(answer);

    const result = await resetPassword(
      start,
      change(email, "123456", "assez-long"),
    );

    expect(result).toEqual({ step: "code", email, message });
    expect(revokeAllSessions).not.toHaveBeenCalled();
  });

  it("refuse un mot de passe de plus de 128 caractères sans appeler Neon", async () => {
    const result = await resetPassword(
      start,
      change("antoine@exemple.test", "123456", "a".repeat(129)),
    );

    expect(result.errors).toEqual({
      password: "Choisis 128 caractères au plus.",
    });
    expect(changePassword).not.toHaveBeenCalled();
  });

  it("refuse un code démesuré sans appeler Neon", async () => {
    const result = await resetPassword(
      start,
      change("antoine@exemple.test", "1".repeat(33), "assez-long"),
    );

    expect(result.errors).toEqual({ code: wrongCode });
    expect(changePassword).not.toHaveBeenCalled();
  });

  const submit = () =>
    resetPassword(
      start,
      change("antoine@exemple.test", "123456", "assez-long"),
    );

  it.each([
    ["échoue", () => revokeAllSessions.mockResolvedValue(false)],
    [
      "est rejetée",
      () => revokeAllSessions.mockRejectedValue(new Error("détail")),
    ],
  ])(
    "le dit à l'écran quand la fermeture des sessions %s deux fois",
    async (_, fail) => {
      fail();
      const log = vi.spyOn(console, "error").mockImplementation(() => {});

      const result = submit();

      await expect(result).rejects.toMatchObject({
        digest: expect.stringContaining(
          ";/auth/sign-in?changed=sessions-ouvertes;",
        ),
      });
      expect(revokeAllSessions).toHaveBeenCalledTimes(2);
      expect(wait).toHaveBeenCalledWith(10_000);
      expect(clearSessionCookies).toHaveBeenCalled();
      log.mockRestore();
    },
  );

  it("réessaie une fois, après 10 secondes, et annonce la réussite", async () => {
    revokeAllSessions.mockResolvedValueOnce(false);

    const result = submit();

    await expect(result).rejects.toMatchObject({
      digest: expect.stringContaining(";/auth/sign-in?changed=1;"),
    });
    expect(revokeAllSessions).toHaveBeenCalledTimes(2);
    expect(wait).toHaveBeenCalledWith(10_000);
  });

  it("revient à l'étape 1 avec l'adresse gardée", async () => {
    const result = await resetPassword(
      { step: "code", email: "antoine@exemple.test" },
      form({ intent: "restart", email: "antoine@exemple.test" }),
    );

    expect(result).toEqual({ step: "email", email: "antoine@exemple.test" });
    expect(sendCode).not.toHaveBeenCalled();
  });

  it.each([
    ["rend une panne", () => changePassword.mockResolvedValue(rejected(502))],
    ["est abandonné", () => changePassword.mockRejectedValue(new Error())],
  ])(
    "annonce le mot de passe changé quand l'envoi %s alors que Neon l'a appliqué",
    async (_, fail) => {
      fail();

      const result = submit();

      await expect(result).rejects.toMatchObject({
        digest: expect.stringContaining(";/auth/sign-in?changed=1;"),
      });
      expect(revokeAllSessions.mock.calls).toEqual([
        [{ email: "antoine@exemple.test", password: "assez-long" }],
      ]);
      expect(clearSessionCookies).toHaveBeenCalled();
    },
  );

  it.each([
    ["refusé", () => revokeAllSessions.mockResolvedValue(false)],
    ["en erreur", () => revokeAllSessions.mockRejectedValue(new Error())],
  ])(
    "reste « indisponible » après un seul essai %s avec le nouveau mot de passe",
    async (_, fail) => {
      changePassword.mockRejectedValue(new Error());
      fail();

      const result = await submit();

      expect(result).toEqual({
        step: "code",
        email: "antoine@exemple.test",
        message: unreachable,
      });
      expect(revokeAllSessions).toHaveBeenCalledTimes(1);
      expect(wait).not.toHaveBeenCalledWith(10_000);
      expect(clearSessionCookies).not.toHaveBeenCalled();
    },
  );

  it("n'essaie pas le mot de passe d'une adresse non admise pendant une panne", async () => {
    changePassword.mockRejectedValue(new Error());

    const result = await resetPassword(
      start,
      change("intrus@exemple.test", "123456", "assez-long"),
    );

    expect(result.message).toBe(wrongCode);
    expect(revokeAllSessions).not.toHaveBeenCalled();
  });

  const outages = [
    [
      "répond 503",
      () => probe.mockResolvedValue(new Response("", { status: 503 })),
    ],
    ["est injoignable", () => probe.mockRejectedValue(new TypeError())],
  ] as const;

  it.each(outages)(
    "dit la même chose à toute adresse quand le service %s",
    async (_, fail) => {
      fail();

      for (const email of ["antoine@exemple.test", "intrus@exemple.test"]) {
        const asked = await resetPassword(start, request(email));
        const changed = await resetPassword(
          start,
          change(email, "123456", "assez-long"),
        );

        expect(asked).toEqual({ step: "email", email, message: unreachable });
        expect(changed).toEqual({ step: "code", email, message: unreachable });
      }
      expect(sendCode).not.toHaveBeenCalled();
      expect(changePassword).not.toHaveBeenCalled();
      for (const [url] of probe.mock.calls)
        expect(url).toBe("https://auth.exemple.test/.well-known/jwks.json");
    },
  );

  it.each([
    ["la demande de code", request("intrus@exemple.test")],
    [
      "le nouveau mot de passe",
      change("intrus@exemple.test", "123456", "assez-long"),
    ],
  ])(
    "ne lance le plancher de durée qu'après la sonde, pour %s",
    async (_, data) => {
      let answer: (response: Response) => void = () => {};
      probe.mockReturnValue(new Promise<Response>((done) => (answer = done)));

      const result = resetPassword(start, data);
      await new Promise((done) => setImmediate(done));

      expect(wait).not.toHaveBeenCalled();
      answer(new Response("{}"));
      await result;
      expect(wait).toHaveBeenCalledWith(800);
    },
  );
});
