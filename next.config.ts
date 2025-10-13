import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimize bundle size
  experimental: {
    optimizePackageImports: [
      '@polkadot/api',
      '@polkadot/keyring',
      '@polkadot/util',
      'typink',
      'dedot'
    ],
  },
  
  // Turbopack configuration
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },

  // Webpack optimizations
  webpack: (config, { isServer, dev }) => {
    if (!isServer && dev) {
      // Split chunks for better caching
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          polkadot: {
            test: /[\\/]node_modules[\\/]@polkadot[\\/]/,
            name: 'polkadot',
            chunks: 'all',
          },
          web3: {
            test: /[\\/]node_modules[\\/](typink|dedot)[\\/]/,
            name: 'web3',
            chunks: 'all',
          },
        },
      };
    }

    return config;
  },
};

export default nextConfig;
