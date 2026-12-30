import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `next dev` only: a second login beside localhost, to see two roles at once
  allowedDevOrigins: ['127.0.0.1'],
  turbopack: { root: __dirname },
  // Hide the floating Next.js dev badge in the corner during `next dev`.
  devIndicators: false,
  // Don't advertise the framework in an X-Powered-By header.
  poweredByHeader: false,
  // Photos are sent through a server action (the default limit is 1 MB). Vercel
  // takes 4.5 MB at most; lib/shrink-photo.ts makes them much smaller first.
  experimental: { serverActions: { bodySizeLimit: "4.4mb" } },
  images: {
    // Photos uploaded to the local Supabase while developing.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    qualities: [75, 90, 95],
    // DiceBear is the avatar fallback for stylists/users (see lib/avatar.ts).
    // Its avatars are SVG, so allow SVG but sandbox it with a strict CSP.
    remotePatterns: [
      { protocol: "https", hostname: "api.dicebear.com" },
      // Supabase Storage public objects (media/avatars buckets) so uploads can
      // go through next/image instead of raw <img>.
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      ...(process.env.NODE_ENV === "development" ? [{ protocol: "http" as const, hostname: "127.0.0.1", port: "54321", pathname: "/storage/v1/object/public/**" }] : []),
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  // "How it works" is now part of the Visit page.
  async redirects() {
    return [
      { source: "/your-visit", destination: "/visit", permanent: true },
      // The account pages became a pop-up; old links and bookmarks open it (their ?next= comes along).
      { source: "/login", destination: "/?account=login", permanent: false },
      { source: "/signup", destination: "/?account=signup", permanent: false },
      { source: "/forgot-password", destination: "/?account=forgot", permanent: false },
      { source: "/admin/login", destination: "/?account=login&next=/admin", permanent: false },
    ];
  },
  // Baseline security headers on every response (HSTS is added by Vercel).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // No other site may frame ours (clickjacking).
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
