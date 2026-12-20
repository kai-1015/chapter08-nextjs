import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tailwind CSSをTurbopackで処理するための設定
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },

  // 外部画像の取得を許可する設定
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.microcms-assets.io",
        pathname: "/assets/**",
      },
      {
        protocol: "https",
        hostname: "placehold.jp",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
