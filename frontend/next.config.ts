import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Monorepo root (Bun workspaces). Set explicitly because frontend/ has its own .git, which
  // otherwise makes Next.js treat frontend/ as the root and miss hoisted packages.
  turbopack: { root: path.join(__dirname, "..") },
  transpilePackages: ["@codefrnd/shared"],
  // `next dev` refuses its scripts to any hostname but localhost, so a page opened through a
  // tunnel never hydrates. List tunnel hostnames in DEV_ORIGINS, e.g. "*.example.dev".
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",").map((origin) => origin.trim()),
  // Pricing lived here before cohorts became the only paid thing.
  redirects: async () => [{ source: "/pricing", destination: "/cohorts", permanent: true }],
  headers: async () => [
    {
      // Cross-origin isolation, so browser runs can block on a SharedArrayBuffer for live input.
      // Site-wide, because client-side navigation keeps the first page's isolation. Safari ignores
      // `credentialless` and stays un-isolated; its interactive runs go to the server.
      // Except /cohorts (a cohort is paid for on /cohorts/pay): Razorpay Checkout's iframe and
      // payment windows break under isolation, so links there are full page loads
      // (lib/billing.ts).
      source: "/((?!cohorts(?:/|$)).*)",
      headers: [
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
      ],
    },
    {
      // Versioned paths (scripts/copy-runtimes.ts), so they never change.
      source: "/runtimes/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
  ],
};

export default nextConfig;
