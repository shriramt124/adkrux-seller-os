import type { NextConfig } from "next";

// STATIC_PREVIEW=1 builds a self-contained single page (hash routing, relative asset paths)
// that can be opened from any folder or file host. The normal build is unaffected.
const preview = process.env.STATIC_PREVIEW === "1";

const nextConfig: NextConfig = preview
  ? {
      reactStrictMode: true,
      output: "export",
      distDir: process.env.PREVIEW_BUILD_DIR || "build-preview",
      assetPrefix: ".",
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_HASH_ROUTER: "1" },
    }
  : { reactStrictMode: true };

export default nextConfig;
