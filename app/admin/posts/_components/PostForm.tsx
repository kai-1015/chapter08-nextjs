"use client";
// カテゴリー選択コンポーネントを読み込む
import CategoriesSelect from "./CategoriesSelect";

// 共通のカテゴリー型を読み込む
import type { Category } from "@/app/_types/Category";
// フォーム送信イベントの型を読み込む
import type { SubmitEvent } from "react";


type Props = {
    // 新規作成か編集かを判定する |:ユニオン型で、「または」を意味する
    mode: "new" | "edit";

    // タイトルと更新関数 void:戻り値がない
    title: string;
    setTitle: (title: string) => void;

    // 記事本文と更新関数
    content: string;
    setContent: (content: string) => void;

    // サムネイルURLと更新関数
    thumbnailUrl: string;
    setThumbnailUrl: (thumbnailUrl: string) => void;

    // 選択済みカテゴリーと更新関数
    selectedCategories: Category[];
    setSelectedCategories: (categories: Category[]) => void;

    // フォーム送信処理
    onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;

    // 記事削除処理（省略可能）　？：オプショナルプロパティで省略かのであることを示す
    onDelete?: () => void;

    // 操作の可否
    disabled: boolean;
};

export default function PostForm({
    mode,
    title,
    setTitle,
    content,
    setContent,
    thumbnailUrl,
    setThumbnailUrl,
    selectedCategories,
    setSelectedCategories,
    onSubmit,
    onDelete,
    disabled
}: Props) {

    return (

        <form onSubmit={onSubmit} className="space-y-6">
            {/* タイトル入力欄 */}
            <div>
                <label htmlFor="title">タイトル</label>

                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={disabled}
                    className="w-full rounded border p-2"
                />
            </div>

            {/* 内容入力欄 */}
            <div >
                <label htmlFor="content">内容</label>

                <textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={disabled}
                    rows={3}
                    className="w-full rounded border p-2"
                />
            </div>

            {/* サムネイルURL入力欄 */}
            <div>
                <label htmlFor="thumbnailUrl">サムネイル</label>

                <input
                    id="thumbnailUrl"
                    value={thumbnailUrl}
                    type="text"
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    disabled={disabled}
                    className="w-full rounded border p-2"
                />

            </div>

            {/* 作成済みのカテゴリー選択コンポーネント */}
            <div>
                <p>カテゴリー</p>

                <CategoriesSelect
                    selectedCategories={selectedCategories}
                    setSelectedCategories={setSelectedCategories}
                    disabled={disabled}
                />
            </div>

            {/* 作成・更新・削除ボタン */}
            <div className="flex gap-4">

                {/* modeに応じてボタンの文字を切り替える */}
                {/* 最初に定義したユニオン型(作成・更新)ボタンは三項演算子で文字を切り替える。 */}
                <button
                    type="submit"
                    disabled={disabled}
                    className="rounded bg-indigo-600 px-4 py-2 text-white"
                >
                    {mode === "new" ? "作成" : "更新"}
                </button>

                {/* 編集モードで削除関数がある場合だけ表示する */}
                {mode === "edit" && onDelete && (
                    <button
                        type="button"
                        onClick={onDelete}
                        disabled={disabled}
                        className="rounded bg-red-600 px-4 py-2 text-white"
                    >
                        削除
                    </button>
                )}

            </div>

        </form>
    )
}