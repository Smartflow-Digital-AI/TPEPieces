import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps the dev overlay badge out of visual-regression screenshots.
  devIndicators: false,

  async redirects() {
    return [
      // Collection URLs people may already have.
      { source: "/collection", destination: "/shop", permanent: true },
      { source: "/our-story", destination: "/about", permanent: true },
    ];
  },
};

export default nextConfig;
