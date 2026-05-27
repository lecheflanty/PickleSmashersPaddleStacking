import type { NextConfig } from "next";

/** Static export — host on Vercel, Netlify, or GitHub Pages (no server required). */
const nextConfig: NextConfig = {
  output: "export",
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
