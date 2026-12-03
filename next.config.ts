import type { NextConfig } from "next";

const scriptSrc =
  process.env.NODE_ENV === "development"
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";

const csp = [
  "default-src 'self'",
  scriptSrc,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

// GitHub Pages: a static export without a server (see README, «Statische Vorschau»). Pages serves the repo under
// /<repo>/, so links and assets need that base path; response headers cannot be set there.
const isStaticPreview = process.env.NEXT_PUBLIC_PREVIEW === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const staticPreview: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  // Server actions cannot be exported: the screens that use them get stubs that answer as for a guest.
  turbopack: {
    resolveAlias: {
      "@/app/konto/actions": "./src/lib/preview-stubs/konto-actions.ts",
      "@/app/miete-teilen/actions": "./src/lib/preview-stubs/miete-teilen-actions.ts",
    },
  },
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(isStaticPreview ? staticPreview : { headers }),
};

async function headers() {
  return [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ];
}

export default nextConfig;
