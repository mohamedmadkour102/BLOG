import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.18", "192.168.1.10", "localhost", "127.0.0.1"],
  // Pages read the books from disk at request time, so the files must ship with the server.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
  },
  async redirects() {
    return [
      { source: "/edited/chapters", destination: "/chapters", permanent: false },
      { source: "/edited/chapters/:slug", destination: "/chapters/:slug", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/admin", destination: "/admin/index.html" },
      { source: "/admin/", destination: "/admin/index.html" },
      { source: "/config.yml", destination: "/admin/config.yml" },
    ];
  },
};

export default nextConfig;
