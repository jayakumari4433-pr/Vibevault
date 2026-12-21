import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the Next.js dev badge (the little "N" shown only on localhost).
  devIndicators: false,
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
