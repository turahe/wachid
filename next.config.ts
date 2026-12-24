import type { NextConfig } from "next";

const blogApiOrigin = (process.env.BLOG_API_ORIGIN || "http://127.0.0.1:8080").replace(/\/$/, "");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    resolveAlias: {
      "@": "./src",
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${blogApiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
