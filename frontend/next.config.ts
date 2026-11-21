import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Monorepo root (Bun workspaces). Set explicitly because frontend/ has its own .git, which
  // otherwise makes Next.js treat frontend/ as the root and miss hoisted packages.
  turbopack: { root: path.join(__dirname, "..") },
  transpilePackages: ["@codefrnd/shared"],
};

export default nextConfig;
