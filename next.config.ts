import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Standard dynamic App Router behavior for authenticated per-user pages */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
