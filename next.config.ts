import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sans ces deux réglages, `next dev` écrit ses consignes d'agent dans le repo (AGENTS.md).
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
