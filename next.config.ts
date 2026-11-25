import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/api/skills/\\[username\\]": ["./profiles/**/*"],
    "/u/\\[username\\]/**": ["./profiles/**/*", "./src/assets/fonts/*"],
    "/u/\\[username\\]": ["./profiles/**/*"],
    "/analysis/\\[jobId\\]": ["./profiles/**/*"],
  },
  async rewrites() {
    return [
      { source: "/@:username", destination: "/u/:username" },
      { source: "/@:username/:path*", destination: "/u/:username/:path*" },
    ];
  },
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
