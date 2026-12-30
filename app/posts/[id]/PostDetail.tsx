"use client";

import Link from "next/link";
import Image from "next/image";

// SWRを読み込む【追加】
import useSWR from "swr";

// 共通fetcherを読み込む【追加】
import { fetcher } from "@/app/_libs/fetcher";

// 画像URL生成の共通関数を読み込む【追加】
import { getPostThumbnailUrl } from "@/app/_libs/postThumbnail";

// 記事詳細レスポンス型を読み込む
import type { PostShowResponse } from "@/app/_types/Post";

// 親コンポーネントから受け取るIDの型
type Props = {
  id: string;
};

export default function PostDetail({ id }: Props) {
  // SWRと共通fetcherで記事詳細を取得する【変更】
  const { data, error, isLoading } =
    useSWR<PostShowResponse, Error>(`/api/posts/${id}`, fetcher);

  // レスポンスから記事情報を取り出す【追加】
  const post = data?.post;

  // 読み込み中の表示
  if (isLoading) {
    return <p className="py-6 text-center">読み込み中...</p>;
  }

  // エラー発生時の表示
  if (error) {
    return <p role="alert">エラー：{error.message}</p>;
  }

  // 記事が存在しない場合
  if (!post) {
    return <p>記事が見つかりませんでした。</p>;
  }

  // 共通関数を使って画像URLを生成する【変更】
  const thumbnailImageUrl = getPostThumbnailUrl(
    post.thumbnailImageKey,
  );

  return (
    <main className="container mx-auto px-4 py-8">
      <article>
        {/* サムネイル画像を表示する【変更】 */}
        <Image
          src={thumbnailImageUrl}
          alt={post.title}
          width={800}
          height={400}
          className="mb-6 h-auto max-w-full"
        />

        {/* 日付・カテゴリー */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <time
            dateTime={post.createdAt}
            className="text-sm text-gray-500"
          >
            {new Date(post.createdAt).toLocaleDateString("ja-JP")}
          </time>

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

        {/* 記事タイトル */}
        <h1 className="mb-6 text-2xl font-bold">
          {post.title}
        </h1>

        {/* 記事本文を安全にテキストとして表示する */}
        <div className="text-gray-700 whitespace-pre-wrap">
          {post.content}
        </div>
      </article>

      {/* 記事一覧へ戻る */}
      <Link href="/" className="mt-8 inline-block text-blue-600">
        記事一覧へ戻る
      </Link>
    </main>
  );
}