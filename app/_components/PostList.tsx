// ブラウザ側でReact Hooksを使用するための宣言
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { MicroCmsPost } from "../_types/MicroCmsPost";
import Image from "next/image";

export default function PostList() {
  // microCMSの記事一覧を配列として管理する
  const [posts, setPosts] = useState<MicroCmsPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // 通信中止用のコントローラーを作成する
    const controller = new AbortController();

    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        setError("");

        // microCMSから記事一覧を取得する
        const res = await fetch(
          "https://fez1tprxxh.microcms.io/api/v1/posts",
          {
            signal: controller.signal,
            headers: {
              "X-MICROCMS-API-KEY": process.env.NEXT_PUBLIC_MICROCMS_API_KEY as string,
            },
          }
        );

        // HTTPエラーを確認する
        if (!res.ok) {
          throw new Error("記事を取得できませんでした");
        }

        // 記事一覧はcontentsプロパティに格納されている
        const data: { contents: MicroCmsPost[] } = await res.json();

        // 通信が中止されていなければ記事一覧を保存する
        if (!controller.signal.aborted) {
          setPosts(data.contents);
        }
      } catch (e) {
        // 通信中止によるエラーは表示しない
        if (controller.signal.aborted) return;

        setError(
          e instanceof Error ? e.message : "通信に失敗しました"
        );
      } finally {
        // 通信が中止されていなければ読み込みを終了する
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchPosts();

    // アンマウント時に通信を中止する
    return () => controller.abort();

    // 依存配列が空なので通常の再レンダリングでは再実行しない
  }, []);

  // 読み込み中の表示
  if (isLoading) {
    return <p className="py-6 text-center">読み込み中...</p>;
  }

  // エラー発生時の表示
  if (error) {
    return <p role="alert">エラー：{error}</p>;
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">記事一覧</h1>

      <div className="flex flex-col">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/posts/${post.id}`}
            className="flex flex-col sm:flex-row gap-4 border-b border-gray-200 py-4"
          >
            {/* thumbnailオブジェクトから画像URLを取得する */}
            <Image
              src={post.thumbnail.url}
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

                {/* カテゴリーオブジェクトを1件ずつ取り出す */}
                {post.categories.map((category) => (
                  <span
                    // カテゴリー固有のIDをkeyに使用する
                    key={category.id}
                    className="rounded-full bg-gray-200 px-3 py-1 text-sm text-gray-800"
                  >
                    {/* カテゴリー名を表示する */}
                    {category.name}
                  </span>
                ))}
              </div>

              {/* タイトル */}
              <h2 className="text-xl font-bold">
                {post.title}
              </h2>

              {/* HTML形式の記事本文を表示する */}
              <div
                className="text-gray-700 line-clamp-2"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}