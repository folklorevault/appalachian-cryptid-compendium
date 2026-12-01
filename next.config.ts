import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

const RYBBIT_HOST = "https://rybbit.folklorevault.com";

// Content Security Policy directives
const cspDirectives = [
  "default-src 'self'",
  // Next.js requires 'unsafe-inline' for hydration scripts; 'unsafe-eval' needed in dev only
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io https://*.mapbox.com",
  "font-src 'self'",
  [
    "connect-src 'self'",
    "https://8thljucm.api.sanity.io",
    "https://8thljucm.apicdn.sanity.io",
    "https://cdn.sanity.io",
    "https://*.mapbox.com",
  ].join(" "),
  "worker-src 'self' blob:",
  // BotID's challenge loads a same-origin fingerprint iframe (/…/fp). Without an
  // explicit frame-src, the browser falls back to child-src and blocks it, which
  // makes checkBotId() treat every real visitor as a bot. See next.config CSP notes.
  "child-src 'self' blob:",
  "frame-src 'self' blob:",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "upgrade-insecure-requests",
];

const csp = cspDirectives.join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Use webpack for production — mapbox-gl's pre-built worker bundle breaks
  // under Turbopack's module processing (ReferenceError: w is not defined)
  webpack: (config) => {
    config.module.noParse = /mapbox-gl\/dist\/mapbox-gl\.js$/;
    return config;
  },
  turbopack: {},
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/analytics/script.js",
        destination: `${RYBBIT_HOST}/api/script.js`,
      },
      {
        source: "/analytics/replay.js",
        destination: `${RYBBIT_HOST}/api/replay.js`,
      },
      {
        source: "/analytics/metrics.js",
        destination: `${RYBBIT_HOST}/api/metrics.js`,
      },
      {
        source: "/analytics/track",
        destination: `${RYBBIT_HOST}/api/track`,
      },
      {
        source: "/analytics/identify",
        destination: `${RYBBIT_HOST}/api/identify`,
      },
      {
        source: "/analytics/session-replay/record/:siteId",
        destination: `${RYBBIT_HOST}/api/session-replay/record/:siteId`,
      },
      {
        source: "/analytics/site/tracking-config/:siteId",
        destination: `${RYBBIT_HOST}/api/site/tracking-config/:siteId`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/field-guide',
        destination: '/',
        permanent: true,
      },
      {
        source: '/anomaly/the-greenbriar-ghost',
        destination: '/anomaly/the-greenbrier-ghost',
        permanent: true,
      },
      {
        source: '/cryptid/Devil%20Monkey',
        destination: '/cryptid/devil-monkey',
        permanent: true,
      },
      {
        source: '/cryptid/brown-mountain-lights',
        destination: '/anomaly/brown-mountain-lights',
        permanent: true,
      },
      // Raven Mocker withdrawn Dec 2026 (cultural-respect call). The Sanity doc
      // is unpublished; send old links home instead of a 404.
      {
        source: '/cryptid/raven-mocker',
        destination: '/',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default withBotId(nextConfig);
