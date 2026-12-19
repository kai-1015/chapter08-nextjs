"use client";

import { useState, type SubmitEvent } from "react";
import PostForm from "../_components/PostForm";
import type { Category } from "@/app/_types/Category";
// 新規記事作成後、編集ページに遷移のため
import { useRouter } from "next/navigation";
// 記事作成APIのリクエスト型・レスポンス型
import type {
    CreatePostRequestBody,
    CreatePostResponse,
} from "../../../_types/Post";

export default function AdminPostNewPage() {

    //ページ遷移を行うためのHook
    const router = useRouter();

    // 記事の入力値を管理する
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [thumbnailUrl, setThumbnailUrl] = useState(
        "https://placehold.jp/800x400.png"
    );

    // 選択済みカテゴリーを管理する
    const [selectedCategories, setSelectedCategories]
        = useState<Category[]>([]);

    // 記事の送信状態を管理する
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 記事の登録時に発生したエラーを管理する
    const [error, setError] = useState("");

    // 記事の新規作成処理
    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {

        // HTML標準のフォーム送信を防止する
        e.preventDefault();

        // 二重送信を防ぐ
        if (isSubmitting) return;

        // 送信開始・以前のエラーを初期化
        setIsSubmitting(true);
        setError("");

        try {

            // APIに送信するデータを作成する
            // APIが要求するデータ構造と一致しているか確認する
            const requestBody: CreatePostRequestBody = {
                title,
                content,
                thumbnailUrl,
                categories: selectedCategories.map(
                    (category) => ({ id: category.id })
                )
            };

            // 記事作成APIにPOSTリクエストを送信する
            const res = await fetch("/api/admin/posts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            // 記事の登録に失敗した場合
            if (!res.ok) {
                throw new Error("記事の作成に失敗しました");
            }

            // 記事の登録結果を確認する
            console.log("記事の作成に成功しました", res.status);

            // APIのレスポンスから作成した記事のIDを取得する
            // 共通のレスポンス型を指定して、記事IDを取り出す
            const { id }: CreatePostResponse = await res.json();

            // 作成した記事の編集ページに遷移する
            router.push(`/admin/posts/${id}`);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "予期しないエラーが発生しました"
            );

        } finally {

            // 成功・失敗にかかわらず送信状態を終了する
            setIsSubmitting(false);

        }
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">
                記事作成
            </h2>

            {error && <p className="text-red-500">{error}</p>}

            {/* 共通フォームに入力値と更新関数を渡す */}
            <PostForm
                mode="new"
                title={title}
                setTitle={setTitle}
                content={content}
                setContent={setContent}
                thumbnailUrl={thumbnailUrl}
                setThumbnailUrl={setThumbnailUrl}
                selectedCategories={selectedCategories}
                setSelectedCategories={setSelectedCategories}
                onSubmit={handleSubmit}
                disabled={isSubmitting}
            />
        </div>
    );
}