import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ['@xyflow/react', '@xyflow/system'],
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;