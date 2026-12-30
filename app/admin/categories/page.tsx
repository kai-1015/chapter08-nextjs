"use client";

import Link from "next/link";
import useSWR from "swr";

// 共通fetcherを読み込む【追加】
import { fetcher } from "@/app/_libs/fetcher";

import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// カテゴリー一覧レスポンス型
import type { CategoryIndexResponse } from "@/app/_types/Category";

export default function AdminCategoryPage() {
  // アクセストークンを取得する
  const { token } = useSupabaseSession();

  // トークン取得後にAPIを呼び出す【追加】
  const key: [string, string] | null = token
    ? ["/api/admin/categories", token]
    : null;

  // SWRと共通fetcherによるカテゴリー一覧取得（GET）【変更】
  const { data, error, isLoading } =
    useSWR<CategoryIndexResponse>(key, fetcher);

  // 取得したカテゴリー一覧を取り出す【変更】
  const categories = data?.categories ?? [];

  // トークン取得前も読み込み中として扱う【追加】
  const loading = !token || isLoading;

  return (
    <div>
      {/* 見出しと新規作成ボタン */}
      <div className="flex flex-row items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">カテゴリー一覧</h1>

        <Link
          href="/admin/categories/new"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          新規作成
        </Link>
      </div>

      {/* 読み込み中の表示 */}
      {loading && <p>読み込み中...</p>}

      {/* エラー発生時の表示【変更】 */}
      {error && (
        <p className="text-red-500">
          {error instanceof Error
            ? error.message
            : "予期しないエラーが発生しました"}
        </p>
      )}

      {/* カテゴリーが存在しない場合 */}
      {!loading && !error && categories.length === 0 && (
        <p>カテゴリーがありません</p>
      )}

      {/* カテゴリーを1件ずつ表示する */}
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/admin/categories/${category.id}`}
          className="flex flex-col border-b border-gray-300 p-4"
        >
          <h2 className="font-bold">{category.name}</h2>
        </Link>
      ))}
    </div>
  );
}