import type { NextConfig } from "next";

// The demo build is exported as static files so it can be bundled inside the Android app.
const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(demo ? { output: "export" as const, trailingSlash: true } : {}),
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] }
};

export default nextConfig;
