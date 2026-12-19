"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import CategoryForm from "../_components/CategoryForm";
// カテゴリー作成APIのリクエスト型・レスポンス型
import type {
    CreateCategoryRequestBody,
    CreateCategoryResponse,
} from "@/app/_types/Category";


export default function AdminCategoryNewPage() {

    // 画面遷移に使用するHook
    const router = useRouter();

    // カテゴリー名を管理する
    const [name, setName] = useState("");

    // 送信状態とエラーを管理する
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    // カテゴリーの新規作成処理（POST）
    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {

        // HTML標準のフォーム送信を防止する
        e.preventDefault();

        // 二重送信を防止する
        if (isSubmitting) return;

        setIsSubmitting(true);
        setError("");

        try {

            // 共通型に合わせて送信データを作成する
            const requestBody: CreateCategoryRequestBody = {
                name
            };

            // カテゴリー作成APIにPOSTリクエストを送信する
            const res = await fetch("/api/admin/categories", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            // 作成に失敗した場合
            if (!res.ok) {
                throw new Error("カテゴリーの作成に失敗しました");
            }

            // 作成したカテゴリーのIDを取得する
            const { id }: CreateCategoryResponse = await res.json();

            // 作成成功を通知する
            alert("カテゴリーを作成しました");

            // カテゴリー編集ページへ遷移する
            router.push(`/admin/categories/${id}`);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "予期しないエラーが発生しました"
            );

        } finally {

            // 送信状態を終了する
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">
                カテゴリー作成
            </h2>

            {/* エラー発生時の表示 */}
            {error && <p className="text-red-500">{error}</p>}

            {/* 共通フォームを新規作成モードで利用する */}
            <CategoryForm
                mode="new"
                name={name}
                setName={setName}
                onSubmit={handleSubmit}
                disabled={isSubmitting}
            />
        </div>
    );
}