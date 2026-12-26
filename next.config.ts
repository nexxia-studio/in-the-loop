import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sans ces deux réglages, `next dev` écrit ses consignes d'agent dans le repo (AGENTS.md).
  agentRules: false,
  experimental: { agentUpgrade: false },
  // `next dev` écrit sinon les arguments des actions serveur, donc e-mail et mot de passe.
  logging: { serverFunctions: false },
  // Posés sur toutes les réponses, redirections et 404 comprises.
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default nextConfig;
