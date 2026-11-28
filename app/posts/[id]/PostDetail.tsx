// React Hooksを利用するため
"use client";

import { useEffect, useState } from "react";
// Next.js独自のコンポーネント
import Link from "next/link";
import Image from "next/image";
import type { Post } from "../../_types/Post";

// 親のpage.tsxから受け取るpropsの型
// URLから取得したidは文字列string型
type Props = {
    id: string;
};

// 記事詳細を表示するコンポーネント
// propsからidを分割代入で受け取る
export default function PostDetail({ id }: Props) {
    // 記事1件のデータを管理
    // 取得前はnull
    const [post, setPost] = useState<Post | null>(null);

    // 読み込み状態を管理
    const [isLoading, setIsLoading] = useState(true);

    // エラーメッセージを管理
    const [error, setError] = useState("");

    // idが変わったときに記事を取得する
    useEffect(() => {
        const controller = new AbortController();

        const fetchPost = async () => {
            try {
                setIsLoading(true);
                setError("");
                setPost(null);

                // URLのidを使って記事1件を取得
                const res = await fetch(
                    `https://1hmfpsvto6.execute-api.ap-northeast-1.amazonaws.com/dev/posts/${id}`,
                    { signal: controller.signal }
                );

                // HTTPエラーを確認
                if (!res.ok) {
                    throw new Error("記事を取得できませんでした");
                }

                // APIのレスポンスを型付きで取得
                // { post: 記事データ } という形式を想定
                const data: { post: Post } = await res.json();

                // 通信が中止されていなければ記事を保存
                if (!controller.signal.aborted) {
                    setPost(data.post);
                }
            } catch (e) {
                // 通信中止によるエラーは表示しない
                if (controller.signal.aborted) return;

                // 発生したエラーのメッセージを保存
                setError(
                    e instanceof Error
                        ? e.message
                        : "予期しないエラーが発生しました"
                );
            } finally {
                // 通信が中止されていなければ読み込み終了
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        fetchPost();

        // アンマウント時やid変更時に通信を中止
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
                {/* サムネイル */}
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

                    {/* カテゴリーIDをkeyに、名前を表示に使用する */}
                    {post.categories.map((category) => (
                        <span
                            key={category.id}
                            className="rounded-full bg-gray-200 px-3 py-1 text-sm text-gray-800"
                        >
                            {category.name}
                        </span>
                    ))}
                </div>

                {/* 記事タイトル */}
                <h1 className="mb-6 text-2xl font-bold">
                    {post.title}
                </h1>

                {/* 記事本文 */}
                <div
                    className="text-gray-700"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                />
            </article>

            {/* 記事一覧へ戻る */}
            <Link href="/" className="mt-8 inline-block text-blue-600">
                記事一覧へ戻る
            </Link>
        </main>
    );
}
