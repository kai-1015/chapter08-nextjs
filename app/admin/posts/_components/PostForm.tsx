"use client";

// ReactのHook・イベント型を読み込む
import { useState, type ChangeEvent, type SubmitEvent } from "react";

// Supabaseと固有ID生成ライブラリを読み込む【追加】
import { supabase } from "@/app/_libs/supabase";
import { v4 as uuidv4 } from "uuid";

// カテゴリー選択コンポーネントを読み込む
import CategoriesSelect from "./CategoriesSelect";

// 共通のカテゴリー型を読み込む
import type { Category } from "@/app/_types/Category";

type Props = {
  // 新規作成か編集かを判定する
  mode: "new" | "edit";

  // タイトルと更新関数
  title: string;
  setTitle: (title: string) => void;

  // 記事本文と更新関数
  content: string;
  setContent: (content: string) => void;

  // サムネイル画像キーと更新関数【変更】
  thumbnailImageKey: string;
  setThumbnailImageKey: (thumbnailImageKey: string) => void;

  // 選択済みカテゴリーと更新関数
  selectedCategories: Category[];
  setSelectedCategories: (categories: Category[]) => void;

  // フォーム送信処理
  onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;

  // 記事削除処理（省略可能）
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
  thumbnailImageKey,
  setThumbnailImageKey,
  selectedCategories,
  setSelectedCategories,
  onSubmit,
  onDelete,
  disabled,
}: Props) {
  // 画像のアップロード状況を管理する【追加】
  const [isUploading, setIsUploading] = useState(false);

  // 送信中または画像アップロード中の場合は操作を制限する
  const isDisabled = disabled || isUploading;

  // 画像アップロード処理【追加】
  const handleImageChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    // 操作中の場合は処理を終了する
    if (isDisabled) return;

    // ファイルが選択されていない場合は処理を終了する
    if (!event.target.files || event.target.files.length === 0) {
      return;
    }

    // 選択された画像を取得する
    const file = event.target.files[0];

    // ファイルの保存先を指定する
    const filePath = `private/${uuidv4()}`;

    // アップロード開始
    setIsUploading(true);

    try {
      // Supabase Storageに画像をアップロードする
      const { data, error } = await supabase.storage
        .from("post_thumbnail")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      // アップロードに失敗した場合
      if (error) {
        alert(error.message);
        return;
      }

      // アップロードされた画像のキーを親コンポーネントに保存する
      setThumbnailImageKey(data.path);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "画像のアップロードに失敗しました",
      );
    } finally {
      // 成功・失敗にかかわらずアップロード状態を終了する
      setIsUploading(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        // アップロード中や画像キーがない場合は送信を防止する
        if (isDisabled || !thumbnailImageKey) {
          e.preventDefault();
          return;
        }

        onSubmit(e);
      }}
      className="space-y-6"
    >
      {/* タイトル入力欄 */}
      <div>
        <label htmlFor="title">タイトル</label>

        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isDisabled}
          className="w-full rounded border p-2"
        />
      </div>

      {/* 内容入力欄 */}
      <div>
        <label htmlFor="content">内容</label>

        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isDisabled}
          rows={3}
          className="w-full rounded border p-2"
        />
      </div>

      {/* サムネイル画像選択欄【変更】 */}
      <div>
        <label htmlFor="thumbnailImageKey">サムネイル</label>

        <input
          id="thumbnailImageKey"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          disabled={isDisabled}
          className="w-full rounded border p-2"
        />

        {/* アップロード中の表示 */}
        {isUploading && <p>画像をアップロード中...</p>}
      </div>

      {/* 作成済みのカテゴリー選択コンポーネント */}
      <div>
        <p>カテゴリー</p>

        <CategoriesSelect
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
          disabled={isDisabled}
        />
      </div>

      {/* 作成・更新・削除ボタン */}
      <div className="flex gap-4">
        {/* modeに応じてボタンの文字を切り替える */}
        <button
          type="submit"
          disabled={isDisabled || !thumbnailImageKey}
          className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {mode === "new" ? "作成" : "更新"}
        </button>

        {/* 編集モードで削除関数がある場合だけ表示する */}
        {mode === "edit" && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            disabled={isDisabled}
            className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
          >
            削除
          </button>
        )}
      </div>
    </form>
  );
}