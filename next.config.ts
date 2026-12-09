import type { NextConfig } from "next";

// Photos uploaded in the admin panel live in the public Supabase bucket "fotos".
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  experimental: {
    serverActions: {
      // Photos in the quote form. The browser shrinks them to a few hundred KB
      // each first; Vercel itself caps a request at 4.5 MB.
      bodySizeLimit: "4mb",
    },
  },
  partialPrefetching: true,
  images: {
    qualities: [75],
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/fotos/**" }]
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
