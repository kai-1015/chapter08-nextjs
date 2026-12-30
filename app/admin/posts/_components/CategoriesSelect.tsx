"use client";

import useSWR from "swr";
import { fetcher } from "@/app/_libs/fetcher";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// カテゴリー型・一覧レスポンス型
import type {
  Category,
  CategoryIndexResponse,
} from "@/app/_types/Category";

import type { CreatePostRequestBody } from "@/app/_types/Post";

// APIに送信する選択済みカテゴリーの型
type SelectedCategories = CreatePostRequestBody["categories"];

type Props = {
  // 選択済みカテゴリーのIDを管理する【変更】
  selectedCategories: SelectedCategories;

  // 選択内容をRHFに反映する【変更】
  onChange: (categories: SelectedCategories) => void;

  disabled: boolean;
};

export default function CategoriesSelect({
  selectedCategories,
  onChange,
  disabled,
}: Props) {
  // アクセストークンを取得する
  const { token } = useSupabaseSession();

  // トークン取得後にAPIを呼び出す
  const key: [string, string] | null = token
    ? ["/api/admin/categories", token]
    : null;

  // SWRと共通fetcherでカテゴリー一覧を取得する【変更】
  const { data, error, isLoading } =
    useSWR<CategoryIndexResponse>(key, fetcher);

  // 表示用のカテゴリー一覧を取り出す
  const categories = data?.categories ?? [];

  // 読み込み状態を管理する
  const loading = !token || isLoading;

  // カテゴリーの選択・解除処理
  const toggleCategory = (category: Category) => {
    // 選択済みか確認する
    const isSelected = selectedCategories.some(
      (selectedCategory) => selectedCategory.id === category.id,
    );

    if (isSelected) {
      // 選択済みの場合は選択解除する
      const result = selectedCategories.filter(
        (selectedCategory) => selectedCategory.id !== category.id,
      );

      onChange(result);
    } else {
      // 未選択の場合はIDだけを追加する【変更】
      onChange([
        ...selectedCategories,
        { id: category.id },
      ]);
    }
  };

  return (
    <div>
      {/* 読み込み中の表示 */}
      {loading && <p>読み込み中...</p>}

      {/* エラーメッセージの表示 */}
      {error && (
        <p className="text-red-500">
          {error instanceof Error
            ? error.message
            : "カテゴリーの取得に失敗しました"}
        </p>
      )}

      {/* カテゴリーをボタンとして表示する */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => {
          // 選択済みかどうかを判定する
          const isSelected = selectedCategories.some(
            (selectedCategory) =>
              category.id === selectedCategory.id,
          );

          return (
            <button
              key={category.id}
              type="button"
              disabled={disabled || !token}
              aria-pressed={isSelected}
              onClick={() => toggleCategory(category)}
              className={`rounded-full border px-3 py-1 text-sm ${isSelected
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-700 border-gray-300"
                }`}
            >
              {category.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}