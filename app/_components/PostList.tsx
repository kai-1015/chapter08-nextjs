// Next.jsに「このコンポーネントでは、ブラウザ側で動くReactの機能を使います」と伝える宣言
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Post } from "../_types/Post";
// next.jsでは独自の画像コンポーネントを使用する
import Image from "next/image";

export default function PostList() {
  //管理状態を明示
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // 中止用のコントローラーを作る
    const controller = new AbortController();

    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch(
          "https://1hmfpsvto6.execute-api.ap-northeast-1.amazonaws.com/dev/posts",
          { signal: controller.signal }
        );

        if (!res.ok) {
          throw new Error("記事を取得できませんでした");
        }

        // APIレスポンスのpostsプロパティを、Post型の配列として定義
        const data: { posts: Post[] } = await res.json();

        if (!controller.signal.aborted) {
          setPosts(data.posts);
        }
        // catch (e)のeは、throw new Error()で投げられたエラーを受け取るための変数
      } catch (e) {
        if (controller.signal.aborted) return;

        setError(
          e instanceof Error ? e.message : "通信に失敗しました"
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchPosts();
    //     return () => {
    //   controller.abort();
    // };の省略形
    return () => controller.abort();

    //ここの[]はuseEffectの依存配列であるが、
    // 依存する値がないため、通常の再レンダリングでは再実行しない
    // マウント時に実行され、アンマウント時にはクリーンアップされる
    // 開発環境のStrict Modeでは追加実行される場合がある
  }, []);


  if (isLoading) {
    return <p className="py-6 text-center">読み込み中...</p>;
  }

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
            {/* サムネイル */}
            <Image
              src={post.thumbnailUrl}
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

                {/* カテゴリーの配列を1件ずつ取り出して表示する */}
                {post.categories.map((category) => (
                  <span
                    // カテゴリーIDをReactのkeyに使用する
                    key={category.id}
                    className="rounded-full bg-gray-200 px-3 py-1 text-sm text-gray-800"
                  >
                    {/* カテゴリーオブジェクトのnameを表示する */}
                    {category.name}
                  </span>
                ))}
              </div>

              {/* タイトル */}
              <h2 className="text-xl font-bold">
                {post.title}
              </h2>

              {/* 本文 */}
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

