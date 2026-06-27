import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.externals = [...(config.externals ?? []), "bufferutil", "utf-8-validate"];
    return config;
  },
};

export default nextConfig;
