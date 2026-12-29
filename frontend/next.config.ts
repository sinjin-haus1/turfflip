import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export so the frontend can be deployed as a static site (Render static service / CDN).
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
