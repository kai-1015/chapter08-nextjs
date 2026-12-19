"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

// 自作APIから取得する記事1件の型
type Post = {
    id: number;
    title: string;
    content: string;
    thumbnailUrl: string;
    createdAt: string;
    postCategories: {
        id: number;
        category: {
            id: number;
            name: string;
        };
    }[];
};

// 記事詳細APIのレスポンス全体の型
type PostShowResponse = {
    post: Post;
};

// 親コンポーネントから受け取るIDの型
type Props = {
    id: string;
};

export default function PostDetail({ id }: Props) {

    // 記事情報・読み込み状態・エラーを管理する
    const [post, setPost] = useState<Post | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // IDに対応する記事を取得する
    useEffect(() => {

        const controller = new AbortController();

        const fetchPost = async () => {

            try {

                setIsLoading(true);
                setError("");
                setPost(null);

                // 自作APIから記事詳細を取得する
                const res = await fetch(`/api/posts/${id}`, {
                    signal: controller.signal
                });

                if (!res.ok) {
                    throw new Error("記事を取得できませんでした");
                }

                // APIのレスポンスを取得する
                const data: PostShowResponse = await res.json();

                // レスポンスから記事情報を取り出す
                if (!controller.signal.aborted) {
                    setPost(data.post);
                }

            } catch (e) {

                // 通信中止によるエラーは表示しない
                if (controller.signal.aborted) return;

                setError(
                    e instanceof Error
                        ? e.message
                        : "予期しないエラーが発生しました"
                );

            } finally {

                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        fetchPost();

        // ページを離れたときやID変更時に通信を中止する
        return () => controller.abort();

    }, [id]);

    // 読み込み中の表示
    if (isLoading) {
        return <p className="py-6 text-center">読み込み中...</p>;
    }

    // エラー発生時の表示
    if (error) {
        return <p role="alert">エラー：{error}</p>;
    }

    // 記事が存在しない場合
    if (!post) {
        return <p>記事が見つかりませんでした。</p>;
    }

    return (
        <main className="container mx-auto px-4 py-8">
            <article>

                {/* 自作APIのサムネイルURLを使用する */}
                <Image
                    src={post.thumbnailUrl}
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