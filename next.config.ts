import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sans ces deux réglages, `next dev` écrit ses consignes d'agent dans le repo (AGENTS.md).
  agentRules: false,
  experimental: { agentUpgrade: false },
  // `next dev` écrit sinon les arguments des actions serveur, donc e-mail et mot de passe.
  logging: { serverFunctions: false },
};

export default nextConfig;
