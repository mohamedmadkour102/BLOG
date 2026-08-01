import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // السماح بالوصول عبر عنوان الشبكة المحلي أثناء التطوير
  allowedDevOrigins: ["192.168.1.18", "localhost"],
  async rewrites() {
    return [
      { source: "/admin", destination: "/admin/index.html" },
      { source: "/admin/", destination: "/admin/index.html" },
      // احتياطي إذا طلب Decap المسار النسبي من الجذر
      { source: "/config.yml", destination: "/admin/config.yml" },
    ];
  },
};

export default nextConfig;
