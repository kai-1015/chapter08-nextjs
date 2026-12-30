"use client";

import Link from "next/link";

// SWRを読み込む【追加】
import useSWR from "swr";

// 共通fetcherを読み込む【追加】
import { fetcher } from "@/app/_libs/fetcher";

import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// 記事一覧レスポンス型を読み込む
import type { PostIndexResponse } from "@/app/_types/Post";

export default function AdminPostPage() {
  // アクセストークンを取得する
  const { token } = useSupabaseSession();

  // APIのURLを定義する【追加】
  const url = "/api/admin/posts";

  // トークン取得後にAPIリクエストを実行する【追加】
  const key: [string, string] | null = token
    ? [url, token]
    : null;

  // SWRと共通fetcherを利用して記事一覧を取得する【変更】
  const { data, error, isLoading } =
    useSWR<PostIndexResponse, Error>(key, fetcher);

  // レスポンスから記事一覧を取り出す【追加】
  const posts = data?.posts ?? [];

  // トークンの取得待ちも読み込み中として扱う【追加】
  const loading = !token || isLoading;

  return (
    <div>
      {/* 見出しと新規作成ボタン */}
      <div className="flex flex-row items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">記事一覧</h1>

        <Link
          href="/admin/posts/new"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          新規作成
        </Link>
      </div>

      {/* データ取得中の表示 */}
      {loading && <p>読み込み中</p>}

      {/* エラー発生時の表示 */}
      {error && (
        <p className="text-red-500">{error.message}</p>
      )}

      {/* 記事が存在しない場合の表示 */}
      {!loading && !error && posts.length === 0 && (
        <p>記事がありません</p>
      )}

      {/* 取得した記事を1件ずつ表示する */}
      {posts.map((post) => (
        <Link
          key={post.id}
          href={`/admin/posts/${post.id}`}
          className="flex flex-col border-b border-gray-300 p-4"
        >
          <h2 className="font-bold">{post.title}</h2>

          <p className="text-gray-500">
            {new Date(post.createdAt).toLocaleDateString("ja-JP")}
          </p>
        </Link>
      ))}
    </div>
  );
}