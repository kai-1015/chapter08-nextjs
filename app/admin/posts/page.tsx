"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

// 共通の記事型・記事一覧レスポンス型を読み込む
import type { Post, PostIndexResponse } from "../../_types/Post";

export default function AdminPostPage() {

    const [posts, setPosts] = useState<Post[]>([]);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // 中止用のコントローラーを作る
        const controller = new AbortController();

        // APIから記事一覧を取得する
        const fetchPosts = async () => {
            try {
                const res = await fetch(
                    '/api/admin/posts',
                    { signal: controller.signal }
                );

                if (!res.ok) {
                    throw new Error("記事を取得できませんでした");
                }

                const data: PostIndexResponse = await res.json();

                // 通信が中止されていなければ記事を保存する
                if (!controller.signal.aborted) {
                    setPosts(data.posts);
                }

            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "予期しないエラーが発生しました"
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        // 関数の起動
        fetchPosts();

        //ページを離れたときに通信を中止する：クリーンアップ関数
        return () => controller.abort();

    }, []);

    return (
        <div>
            {/* 見出しと新規作成ボタン */}
            <div className="flex flex-row items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">記事一覧</h1>
                <Link
                    href="/admin/posts/new"
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                    新規作成
                </Link>
            </div>

            {/* データ取得中の表示 */}
            {isLoading && <p>読み込み中</p>}

            {/* エラー発生時の表示 */}
            {error && <p className="text-red-500">{error}</p>}

            {/* 記事が存在しない場合の表示 */}
            {!isLoading && !error && posts.length === 0 && (
                <p>記事がありません</p>
            )}


            {/* 取得した記事を1件ずつ表示する */}
            {posts.map((post) => (

                <Link
                    key={post.id}
                    href={`/admin/posts/${post.id}`}
                    className="flex flex-col border-b border-gray-300 p-4"
                >
                    <h2 className="font-bold">
                        {post.title}
                    </h2>

                    <p className="text-gray-500">
                        {new Date(post.createdAt).toLocaleDateString("ja-JP")}
                    </p>
                </Link>
            ))}
        </div>
    );
}