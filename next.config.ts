import type { NextConfig } from "next";

// 環境変数からSupabaseのURLを取得する【追加】
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// SupabaseのURLが設定されていなければエラーにする
if (!supabaseUrl) {
  throw new Error("SupabaseのURLが設定されていません");
}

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
      // Supabase Storageの画像取得を許可する【追加】
      {
        protocol: "https",
        hostname: new URL(supabaseUrl).hostname,
        pathname: "/storage/v1/object/public/post_thumbnail/**",
      },
    ],
  },
};

export default nextConfig;