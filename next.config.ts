
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 外部画像の表示を許可する設定
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.jp",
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
