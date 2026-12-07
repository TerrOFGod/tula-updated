import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.NEXT_OUTPUT_STANDALONE === 'true' ? 'standalone' : undefined,
  transpilePackages: ['@xyflow/react', '@xyflow/system'],
  experimental: {
    optimizePackageImports: ['radix-ui', '@xyflow/react'],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;