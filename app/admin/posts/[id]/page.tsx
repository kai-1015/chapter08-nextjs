"use client";

import { useState, useEffect, type SubmitEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import PostForm from "../_components/PostForm";
import type { Category } from "@/app/_types/Category";
// 記事詳細レスポンス型・記事更新リクエスト型
import type {
    PostShowResponse,
    UpdatePostRequestBody,
} from "../../../_types/Post";



export default function AdminPostEditPage() {

    // URLから記事IDを取得する
    const { id } = useParams<{ id: string }>();

    // 削除成功後の画面遷移に使用する
    const router = useRouter();

    // 記事の入力値を管理する
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [thumbnailUrl, setThumbnailUrl] = useState("");

    // 選択済みカテゴリーを管理する
    const [selectedCategories, setSelectedCategories]
        = useState<Category[]>([]);

    // 記事の取得状況とエラーを管理する
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // 記事の更新・削除状況とエラーを管理する
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // 記事情報の取得処理（GET）
    useEffect(() => {

        const controller = new AbortController();

        const fetchPost = async () => {

            setIsLoading(true);
            setError("");

            try {

                const res = await fetch(
                    `/api/admin/posts/${id}`,
                    { signal: controller.signal }
                );

                if (!res.ok) {
                    throw new Error("記事を取得できませんでした");
                }

                const data: PostShowResponse = await res.json();

                // 通信が中止されていた場合はstateを更新しない
                if (controller.signal.aborted) return;

                const { post } = data;

                // 取得した記事情報をstateに保存する
                setTitle(post.title);
                setContent(post.content);
                setThumbnailUrl(post.thumbnailUrl);

                // 中間テーブルからカテゴリー情報を抽出する
                setSelectedCategories(
                    post.postCategories.map(
                        (postCategory) => postCategory.category
                    )
                );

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

        fetchPost();

        return () => controller.abort();

    }, [id]);

    // 記事の更新処理（PUT）
    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {

        // HTML標準のフォーム送信を防止する
        e.preventDefault();

        // 二重送信を防止する
        if (isSubmitting) return;

        // 送信開始・エラーの初期化
        setIsSubmitting(true);
        setSubmitError("");

        try {

            // APIが必要とするデータ形式に変換する
            // 共通のリクエスト型に合わせて送信データを作成する
            const requestBody: UpdatePostRequestBody = {
                title,
                content,
                thumbnailUrl,
                categories: selectedCategories.map(
                    (category) => ({ id: category.id })
                )
            };

            // IDを指定してPUTリクエストを送信する
            const res = await fetch(`/api/admin/posts/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            // 記事の更新に失敗した場合
            if (!res.ok) {
                throw new Error("記事の更新に失敗しました");
            }

            // 更新成功時に通知する
            alert("記事を更新しました");

        } catch (error) {

            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "予期しないエラーが発生しました"
            );

        } finally {

            // 送信状態を終了する
            setIsSubmitting(false);
        }
    };


    // 記事の削除処理（DELETE）
    const handleDelete = async () => {

        // 二重送信を防止する
        if (isSubmitting) return;

        // 削除確認：キャンセルされた場合は処理を終了する
        if (!confirm("本当に記事を削除しますか？")) return;

        // 送信開始・エラーの初期化
        setIsSubmitting(true);
        setSubmitError("");

        try {

            // 記事削除APIにDELETEリクエストを送信する
            const res = await fetch(`/api/admin/posts/${id}`, {
                method: "DELETE"
            });

            // 削除に失敗した場合
            if (!res.ok) {
                throw new Error("記事の削除に失敗しました");
            }

            // 削除成功後は記事一覧ページに遷移する
            router.push("/admin/posts");

        } catch (error) {

            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "予期しないエラーが発生しました"
            );

        } finally {

            // 送信状態を終了する
            setIsSubmitting(false);
        }
    };

    // 読み込み中の表示
    if (isLoading) return <p>読み込み中...</p>;

    // 記事取得時のエラー表示
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">
                記事編集
            </h2>

            {/* 記事更新時のエラー表示 */}
            {submitError && (
                <p className="text-red-500">{submitError}</p>
            )}

            {/* 共通フォームを編集モードで再利用する */}
            <PostForm
                mode="edit"
                title={title}
                setTitle={setTitle}
                content={content}
                setContent={setContent}
                thumbnailUrl={thumbnailUrl}
                setThumbnailUrl={setThumbnailUrl}
                selectedCategories={selectedCategories}
                setSelectedCategories={setSelectedCategories}
                onSubmit={handleSubmit}
                onDelete={handleDelete}
                disabled={isSubmitting}
            />
        </div>
    );
}