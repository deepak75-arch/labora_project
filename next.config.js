/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
  reactStrictMode: true,
  
  // Set output file tracing root to silence workspace warning
  outputFileTracingRoot: path.join(__dirname),
  
  // Disable type checking during build
  typescript: {
    ignoreBuildErrors: true,
  },
  
  // Disable ESLint during build
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // Configure page extensions to include TypeScript
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  
  // Configure webpack
  webpack: (config, { isServer, dev }) => {
    // Add path alias resolution
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, 'src'),
    };
    
    // Handle Node.js modules for the browser
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        // Exclude Node.js modules that are not needed in the browser
        fs: false,
        net: false,
        tls: false,
        dns: false,
        child_process: false,
        // Handle undici specifically
        undici: false,
      };
      
      // Exclude undici from being processed by Next.js
      if (!config.externals) {
        config.externals = [];
      }
      if (Array.isArray(config.externals)) {
        config.externals.push('undici');
      } else if (typeof config.externals === 'object') {
        config.externals['undici'] = 'undici';
      }
    } else {
      // For server-side, ensure undici is properly resolved
      config.resolve.alias.undici = false;
    }

    // Add rule to handle private class fields in undici
    config.module.rules.push({
      test: /node_modules[\/]@?undici.*\.m?js$/,
      use: {
        loader: 'babel-loader',
        options: {
          presets: [
            ['@babel/preset-env', { 
              targets: { node: 'current' },
              modules: 'commonjs',
              useBuiltIns: 'usage',
              corejs: 3,
            }],
          ],
          plugins: [
            '@babel/plugin-proposal-class-properties',
            '@babel/plugin-proposal-private-methods',
            '@babel/plugin-proposal-private-property-in-object',
          ],
        },
      },
    });
    
    // Only enable source maps in development
    if (!dev) {
      config.devtool = 'source-map';
    }
    
    return config;
  },
  
  // Configure images
  images: {
    domains: ['firebasestorage.googleapis.com', 'lh3.googleusercontent.com'],
  },
  
  // Environment variables that should be available on the client
  env: {
    // These will be available on both server and client
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBTWoZ4O9KKUpvQucMfdowu-eWuW25BMhk",
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "labora-74c0f.firebaseapp.com",
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "labora-74c0f",
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "labora-74c0f.appspot.com",
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "666986199914",
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:666986199914:web:5fa98312ea054326d44313",
  },
};

module.exports = nextConfig;
