import type { NextConfig } from "next";

const blogApiOrigin = (process.env.BLOG_API_ORIGIN || "http://127.0.0.1:8080").replace(/\/$/, "");
const staticExport = process.env.PAGES_STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    resolveAlias: {
      "@": "./src",
    },
  },
};

if (staticExport) {
  nextConfig.output = "export";
  nextConfig.images = { unoptimized: true };
} else {
  nextConfig.rewrites = async () => [
    {
      source: "/api/:path*",
      destination: `${blogApiOrigin}/api/:path*`,
    },
  ];
}

export default nextConfig;
