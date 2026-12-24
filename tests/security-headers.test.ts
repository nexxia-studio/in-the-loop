// @vitest-environment node
import { describe, expect, it } from "vitest";

import nextConfig from "../next.config";

describe("en-têtes de sécurité", () => {
  it("sont posés sur tous les chemins", async () => {
    const rules = await nextConfig.headers?.();

    expect(rules).toEqual([
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ]);
  });
});
