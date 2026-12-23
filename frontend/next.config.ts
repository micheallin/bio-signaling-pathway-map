import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const repoBasePath = process.env.PAGES_BASE_PATH || "/bio-signaling-pathway-map";

const nextConfig: NextConfig = isGitHubPages
  ? {
      output: "export",
      basePath: repoBasePath,
      assetPrefix: `${repoBasePath}/`,
      trailingSlash: true,
      images: {
        unoptimized: true,
      },
    }
  : {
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
