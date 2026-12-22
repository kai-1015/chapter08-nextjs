"use client";

import { useState, useEffect } from "react";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// 共通のカテゴリー型を読み込む
import type { Category, CategoryIndexResponse } from "@/app/_types/Category";

type Props = {
  selectedCategories: Category[];
  setSelectedCategories: (categories: Category[]) => void;
  disabled: boolean;
};

export default function CategoriesSelect({
  selectedCategories,
  setSelectedCategories,
  disabled,
}: Props) {
  // アクセストークンを取得する【追加】
  const { token } = useSupabaseSession();

  // カテゴリー一覧を管理する
  const [categories, setCategories] = useState<Category[]>([]);

  // エラーメッセージを管理する
  const [error, setError] = useState("");

  // 読み込み状況を管理する
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // トークンが取得できるまでAPIを呼び出さない【追加】
    if (!token) return;

    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/admin/categories", {
          // 認証用トークンを送信する【追加】
          headers: {
            Authorization: token,
          },
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("カテゴリーを取得できませんでした");
        }

        const data: CategoryIndexResponse = await res.json();

        // 通信が中止されていなければstateを更新する
        if (!controller.signal.aborted) {
          setCategories(data.categories);
          setError("");
        }
      } catch (error) {
        // 意図的な通信中止の場合はエラー表示しない
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "予期しないエラーが発生しました",
        );
      } finally {
        // 通信が中止されていなければ読込を終了する
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchCategories();

    return () => controller.abort();
  }, [token]); // トークン取得時・更新時に処理を実行する【変更】

  const toggleCategory = (category: Category) => {
    // ① some()で選択済みか確認する
    const isSelected = selectedCategories.some(
      (selectedCategory) => selectedCategory.id === category.id,
    );

    if (isSelected) {
      // ② filter()で選択解除する
      const result = selectedCategories.filter(
        (selectedCategory) => selectedCategory.id !== category.id,
      );

      // 親コンポーネントの選択済みカテゴリーを更新する
      setSelectedCategories(result);
    } else {
      // ③ 既存の配列にクリックしたカテゴリーを追加する
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  return (
    <div>
      {/* ① 読み込み中の表示 */}
      {isLoading && <p>読み込み中...</p>}

      {/* ② エラーメッセージの表示 */}
      {error && <p className="text-red-500">{error}</p>}

      {/* ③ mapを使ってカテゴリーをボタンとして表示 */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => {
          // 選択済みのカテゴリーかどうかを判定する
          const isSelected = selectedCategories.some(
            (selectCategory) => category.id === selectCategory.id,
          );

          return (
            <button
              key={category.id}
              type="button"
              disabled={disabled || !token}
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