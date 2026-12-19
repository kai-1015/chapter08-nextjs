"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
// 共通のカテゴリー型・一覧レスポンス型
import type {
    Category,
    CategoryIndexResponse,
} from "@/app/_types/Category";


export default function AdminCategoryPage() {

    // カテゴリー一覧・エラー・取得状況を管理する
    const [categories, setCategories] = useState<Category[]>([]);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    // カテゴリー一覧を取得する
    useEffect(() => {

        const controller = new AbortController();

        const fetchCategories = async () => {

            try {

                const res = await fetch("/api/admin/categories", {
                    signal: controller.signal
                });

                if (!res.ok) {
                    throw new Error("カテゴリーを取得できませんでした");
                }

                const data: CategoryIndexResponse = await res.json();

                // 通信が中止されていなければstateを更新する
                if (!controller.signal.aborted) {
                    setCategories(data.categories);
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

        fetchCategories();

        // ページを離れたときに通信を中止する
        return () => controller.abort();

    }, []);

    return (
        <div>
            {/* 見出しと新規作成ボタン */}
            <div className="flex flex-row items-center justify-between mb-4">

                <h1 className="text-2xl font-bold">
                    カテゴリー一覧
                </h1>

                <Link
                    href="/admin/categories/new"
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                    新規作成
                </Link>

            </div>

            {/* 読み込み中の表示 */}
            {isLoading && <p>読み込み中...</p>}

            {/* エラー発生時の表示 */}
            {error && <p className="text-red-500">{error}</p>}

            {/* カテゴリーが存在しない場合 */}
            {!isLoading && !error && categories.length === 0 && (
                <p>カテゴリーがありません</p>
            )}

            {/* カテゴリーを1件ずつ表示する */}
            {categories.map((category) => (

                <Link
                    key={category.id}
                    href={`/admin/categories/${category.id}`}
                    className="flex flex-col border-b border-gray-300 p-4"
                >
                    <h2 className="font-bold">
                        {category.name}
                    </h2>
                </Link>

            ))}
        </div>
    );
}