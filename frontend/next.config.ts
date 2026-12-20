import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone', // Required for Docker production build
  // Next 15 default dynamic staleTime is 0 — every sidebar click waited on RSC.
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
  outputFileTracingRoot: __dirname, // Fix for multiple lockfiles warning
  serverExternalPackages: [], // Fix for routesManifest.dataRoutes error
  
  // SEO Optimizations
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  
  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000, // 1 year
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  
  // Headers for better caching and security
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  
  env: {
    PORT: process.env.PORT || '5000',
  },
  serverRuntimeConfig: {
    port: process.env.PORT || 5000,
  },
  publicRuntimeConfig: {
    port: process.env.PORT || 5000,
  },
};

export default nextConfig;