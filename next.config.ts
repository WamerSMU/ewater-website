import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

const connectSrc =
  "connect-src 'self' https://*.supabase.co https://*.supabase.in https://app.posthog.com https://*.upstash.io" +
  (isDev ? " http://localhost:* ws: wss:" : "");

const csp =
  "default-src 'self'; " +
  "script-src 'self' 'unsafe-inline' https://app.posthog.com; " +
  "style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: https:; " +
  connectSrc + "; " +
  "frame-ancestors 'none'; base-uri 'self';";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Your referrer policy is even stricter than mine—keep it:
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
        ],
      },
      { source: '/api/(.*)', headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }] },
    ];
  },
};

export default nextConfig;
