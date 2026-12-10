import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old Past Music page became the Past Years pages.
  redirects() {
    return [
      { source: "/past-music", destination: "/past-years/2026", permanent: false },
      { source: "/past-years", destination: "/past-years/2026", permanent: false },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
