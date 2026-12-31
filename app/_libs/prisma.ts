// Prisma Clientを読み込む
import { PrismaClient } from "@/app/generated/prisma/client";

// PostgreSQL用のアダプターを読み込む
import { PrismaPg } from "@prisma/adapter-pg";

// 環境変数からDBの接続情報を取得する
const connectionString = process.env.DATABASE_URL;

// 環境変数が設定されているか確認する
if (!connectionString) {
  throw new Error("DATABASE_URLが設定されていません");
}

// PostgreSQL用のアダプターを作成する
const adapter = new PrismaPg({
  connectionString,
});

// Prisma Clientを生成する
export const prisma = new PrismaClient({
  adapter,
});