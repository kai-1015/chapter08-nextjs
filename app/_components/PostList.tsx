"use client";

import Link from "next/link";
import Image from "next/image";

// SWRを読み込む【追加】
import useSWR from "swr";

// 共通fetcherを読み込む【追加】
import { fetcher } from "@/app/_libs/fetcher";

// 画像URL生成の共通関数を読み込む【追加】
import { getPostThumbnailUrl } from "@/app/_libs/postThumbnail";

// 記事一覧レスポンス型を読み込む
import type { PostIndexResponse } from "@/app/_types/Post";

export default function PostList() {
  // SWRと共通fetcherを利用して記事一覧を取得する【変更】
  const { data, error, isLoading } =
    useSWR<PostIndexResponse, Error>("/api/posts", fetcher);

  // レスポンスから記事一覧を取り出す【追加】
  const posts = data?.posts ?? [];

  // 読み込み中の表示
  if (isLoading) {
    return <p className="py-6 text-center">読み込み中...</p>;
  }

  // エラー発生時の表示
  if (error) {
    return <p role="alert">エラー：{error.message}</p>;
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">記事一覧</h1>

      <div className="flex flex-col">
        {posts.map((post) => {
          // 共通関数を使って画像URLを生成する【変更】
          const thumbnailImageUrl = getPostThumbnailUrl(
            post.thumbnailImageKey,
          );

          return (
            <Link
              key={post.id}
              href={`/posts/${post.id}`}
              className="flex flex-col sm:flex-row gap-4 border-b border-gray-200 py-4"
            >
              {/* サムネイル画像を表示する【変更】 */}
              <Image
                src={thumbnailImageUrl}
                alt={post.title}
                width={208}
                height={140}
                className="w-full sm:w-52 h-auto object-contain shrink-0 self-start"
              />

              <div className="flex-1 min-w-0">
                {/* 日付・カテゴリー */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-gray-500">
                    {new Date(post.createdAt).toLocaleDateString("ja-JP")}
                  </span>

                  {/* 中間テーブルからカテゴリー名を取得する */}
                  {post.postCategories.map((postCategory) => (
                    <span
                      key={postCategory.id}
                      className="rounded-full bg-gray-200 px-3 py-1 text-sm text-gray-800"
                    >
                      {postCategory.category.name}
                    </span>
                  ))}
                </div>

                {/* タイトル */}
                <h2 className="text-xl font-bold">{post.title}</h2>

                {/* 記事本文を安全にテキストとして表示する */}
                <div className="text-gray-700 line-clamp-2">
                  {post.content}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}