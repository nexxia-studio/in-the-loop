// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { signOut } from "./actions";

const upstream = vi.hoisted(() => vi.fn());
const clearSessionCookies = vi.hoisted(() => vi.fn());
vi.mock("@/auth/server", () => ({ auth: { signOut: upstream } }));
vi.mock("@/auth/session-cookies", () => ({ clearSessionCookies }));

const toSignIn = { digest: expect.stringContaining(";/auth/sign-in;") };

describe("signOut", () => {
  beforeEach(() => {
    upstream.mockReset();
    clearSessionCookies.mockReset();
  });

  it.each([
    ["Neon répond", () => upstream.mockResolvedValue({ error: null })],
    ["Neon ne répond pas", () => upstream.mockRejectedValue(new Error())],
  ])("retire la session et mène à la connexion quand %s", async (_, answer) => {
    answer();

    const result = signOut();

    await expect(result).rejects.toMatchObject(toSignIn);
    expect(upstream).toHaveBeenCalled();
    expect(clearSessionCookies).toHaveBeenCalled();
  });
});
