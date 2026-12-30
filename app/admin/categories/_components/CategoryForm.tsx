"use client";

import type { SubmitEvent } from "react";

// RHFのregister関数の型を読み込む【追加】
import type { UseFormRegister } from "react-hook-form";

// 既存の共通リクエスト型を読み込む【追加】
import type { CreateCategoryRequestBody } from "@/app/_types/Category";

type Props = {
  // 新規作成・編集モードの切り替え
  mode: "new" | "edit";

  // RHFの入力欄登録関数【変更】
  register: UseFormRegister<CreateCategoryRequestBody>;

  // カテゴリー名のバリデーションエラー【追加】
  nameError?: string;

  // フォーム送信処理
  onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;

  // 削除処理（省略可能）
  onDelete?: () => void;

  // 操作の可否
  disabled: boolean;
};

export default function CategoryForm({
  mode,
  register,
  nameError,
  onSubmit,
  onDelete,
  disabled,
}: Props) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* カテゴリー名の入力欄 */}
      <div>
        <label htmlFor="name">カテゴリー名</label>

        <input
          id="name"
          type="text"
          {...register("name")}
          disabled={disabled}
          aria-invalid={!!nameError}
          className="w-full rounded border p-2"
        />

        {/* バリデーションエラーの表示【追加】 */}
        {nameError && (
          <p className="mt-1 text-sm text-red-500" role="alert">
            {nameError}
          </p>
        )}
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