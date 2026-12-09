import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["172.28.240.1", "127.0.0.1"],
  turbopack: {
    root: process.cwd(),
  },
};
export default nextConfig;
