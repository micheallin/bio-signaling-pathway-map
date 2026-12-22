import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    const localBackend =
      process.env.LOCAL_FASTAPI_ORIGIN || "http://127.0.0.1:8000";
    return [
      {
        source: "/local-engine/:path*",
        destination: `${localBackend}/:path*`,
      },
    ];
  },
};

export default nextConfig;
