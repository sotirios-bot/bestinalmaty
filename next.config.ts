import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  poweredByHeader: false,
  async redirects() {
    // Pages that were merged or removed, in every language: English at the root, the others under /ru and /zh.
    const moved: [string, string][] = [
      ["/cookies", "/privacy#cookies"],
      ["/collaborate", "/contact"],
      // Neighbourhoods are on Where to stay now; listings, categories and sign-up are gone.
      ["/n", "/where-to-stay"],
      ["/n/:slug", "/where-to-stay"],
      ["/c/:path*", "/"],
      ["/p/:path*", "/"],
      ["/list", "/for-business"],
      ["/claim/:path*", "/for-business"],
      ["/videos/:slug", "/videos"],
      ["/dashboard", "/"],
      ["/signin/:path*", "/"],
      ["/admin/:path*", "/"],
      // The visa checker and phrasebook are gone: the site keeps only what is unique to the city.
      ["/visa", "/first-time"],
      ["/phrases", "/first-time"],
      // The About page is gone too.
      ["/about", "/"],
    ];
    return moved.flatMap(([source, destination]) => [
      { source, destination, permanent: true },
      { source: `/:locale(ru|zh)${source}`, destination: `/:locale${destination === "/" ? "" : destination}`, permanent: true },
    ]);
  },
  async rewrites() {
    // IndexNow key file: /<key>.txt (keys are 8-128 hex/dash characters).
    return [{ source: "/:key([a-zA-Z0-9-]{8,128}).txt", destination: "/api/indexnow-key/:key" }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
        ],
      },
    ];
  },
};

export default nextConfig;
