// .envファイルから環境変数を読み込む
import "dotenv/config";

// Prismaの設定に必要な機能を読み込む
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  // DBの設計情報が記述されているファイルの場所
  schema: "prisma/schema.prisma",

  // DB構造の変更履歴を保存する場所
  migrations: {
    path: "prisma/migrations",
  },

  // データベースの接続先
  datasource: {
    url: env("DATABASE_URL"),
  },
});
