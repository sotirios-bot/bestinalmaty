import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Local preview database (WebAssembly Postgres): loaded from node_modules, not bundled.
  serverExternalPackages: ["@electric-sql/pglite", "@electric-sql/pglite-postgis"],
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
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  poweredByHeader: false,
  async redirects() {
    // The Cookie Policy was merged into the Privacy & Cookie Policy.
    // Collaborate was merged into Contact.
    return [
      { source: "/cookies", destination: "/privacy#cookies", permanent: true },
      { source: "/collaborate", destination: "/contact", permanent: true },
      { source: "/:locale/collaborate", destination: "/:locale/contact", permanent: true },
    ];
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
