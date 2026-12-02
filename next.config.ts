import type { NextConfig } from "next";

// Product media: once NEXT_PUBLIC_MEDIA_URL is the custom R2 domain (media.maplesgatenigeria.com), next/image may
// optimise from it. While it's unset or the r2.dev dev URL, media is served locally through /media/<key>.
const mediaBase = process.env.NEXT_PUBLIC_MEDIA_URL;
const mediaHost = mediaBase && !/\.r2\.dev\b/.test(mediaBase) ? new URL(mediaBase) : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: mediaHost
      ? [{ protocol: mediaHost.protocol.replace(":", "") as "https" | "http", hostname: mediaHost.hostname, pathname: "/products/**" }]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
