// Supabase Clientを作成する関数を読み込む
import { createClient } from "@supabase/supabase-js";

// 環境変数からSupabaseの接続情報を取得する
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// 環境変数が設定されているか確認する
if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabaseの環境変数が設定されていません");
}

// Supabase Clientを生成する
export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);