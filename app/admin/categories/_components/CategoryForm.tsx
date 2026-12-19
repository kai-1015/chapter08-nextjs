"use client";

import type { SubmitEvent } from "react";

type Props = {

    // 新規作成・編集モードの切り替え
    mode: "new" | "edit";

    // カテゴリー名と更新関数
    name: string;
    setName: (name: string) => void;

    // フォーム送信処理
    onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;

    // 削除処理（省略可能）
    onDelete?: () => void;

    // 操作の可否
    disabled: boolean;
};

export default function CategoryForm({
    mode,
    name,
    setName,
    onSubmit,
    onDelete,
    disabled
}: Props) {

    return (
        <form onSubmit={onSubmit} className="space-y-6">

            {/* カテゴリー名の入力欄 */}
            <div>
                <label htmlFor="name">カテゴリー名</label>

                <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={disabled}
                    className="w-full rounded border p-2"
                />
            </div>

            {/* 作成・更新・削除ボタン */}
            <div className="flex gap-4">

                {/* モードに応じてボタンの文字を切り替える */}
                <button
                    type="submit"
                    disabled={disabled}
                    className="rounded bg-indigo-600 px-4 py-2 text-white"
                >
                    {mode === "new" ? "作成" : "更新"}
                </button>

                {/* 編集モードでのみ削除ボタンを表示する */}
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
    );
}