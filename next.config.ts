import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  webpack: (config) => {
    config.externals = [...(config.externals || []), "@prisma/client", "bcryptjs"];
    return config;
  },
};

export default nextConfig;
