import path from "node:path";
import type { NextConfig } from "next";
import { buildApiRewriteRules } from "./src/lib/api-config";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return buildApiRewriteRules(process.env.BACKEND_URL, process.env.NODE_ENV);
  },
  turbopack: {
    root: path.resolve(import.meta.dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
