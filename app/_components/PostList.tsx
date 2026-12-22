"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

// Supabase Storageを利用するために読み込む【追加】
import { supabase } from "@/app/_libs/supabase";

// 共通の記事型・一覧レスポンス型
import type { Post, PostIndexResponse } from "../_types/Post";

export default function PostList() {
  // 記事一覧・取得状況・エラーを管理する
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // 通信中止用のコントローラーを作成する
    const controller = new AbortController();

    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        setError("");

        // 自作APIから記事一覧を取得する
        const res = await fetch("/api/posts", {
          signal: controller.signal,
        });

        // HTTPエラーを確認する
        if (!res.ok) {
          throw new Error("記事を取得できませんでした");
        }

        // APIのレスポンスを取得する
        const data: PostIndexResponse = await res.json();

        // 通信が中止されていなければ記事一覧を保存する
        if (!controller.signal.aborted) {
          setPosts(data.posts);
        }
      } catch (e) {
        // 通信中止によるエラーは表示しない
        if (controller.signal.aborted) return;

        setError(e instanceof Error ? e.message : "通信に失敗しました");
      } finally {
        // 読み込み状態を終了する
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchPosts();

    // アンマウント時に通信を中止する
    return () => controller.abort();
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
        {posts.map((post) => {
          // 画像キーからStorageの公開URLを生成する【追加】
          const { data } = supabase.storage
            .from("post_thumbnail")
            .getPublicUrl(post.thumbnailImageKey);

          return (
            <Link
              key={post.id}
              href={`/posts/${post.id}`}
              className="flex flex-col sm:flex-row gap-4 border-b border-gray-200 py-4"
            >
              {/* Storageの公開URLを使用して画像を表示する【変更】 */}
              <Image
                src={data.publicUrl}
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
                <div className="text-gray-700 line-clamp-2">{post.content}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}