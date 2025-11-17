import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimize bundle size for Ethereum/Web3 libraries
  experimental: {
    optimizePackageImports: [
      'ethers',
      '@tanstack/react-query'
    ],
    // Disable Turbopack temporarily to avoid race conditions
    turbo: undefined,
  },

  // Webpack optimizations (more stable than Turbopack for this use case)
  webpack: (config, { isServer, dev }) => {
    // Prevent race conditions with build manifest
    if (!isServer) {
      config.output = config.output || {};
      config.output.filename = dev ? 'static/chunks/[name].js' : 'static/chunks/[name].[contenthash].js';
      config.output.chunkFilename = dev ? 'static/chunks/[name].js' : 'static/chunks/[name].[contenthash].js';

      // Handle node modules for browser
      config.resolve = config.resolve || {};
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }

    if (!isServer && dev) {
      // Split chunks for better caching
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          ethers: {
            test: /[\\/]node_modules[\\/]ethers[\\/]/,
            name: 'ethers',
            chunks: 'all',
            priority: 10,
          },
          web3: {
            test: /[\\/]node_modules[\\/](web3|@metamask)[\\/]/,
            name: 'web3',
            chunks: 'all',
            priority: 10,
          },
        },
      };
    }

    return config;
  },
};

export default nextConfig;
