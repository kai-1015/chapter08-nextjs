
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 外部画像の表示を許可する設定
  images: {
    remotePatterns: [
      // microCMSの外部画像を許可する
      {
        protocol: "https",
        hostname: "images.microcms-assets.io",
        pathname: "/assets/**",
      },
    ],
  },

  // Tailwind CSSをTurbopackで処理する設定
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
