"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";

import {
  Controller,
  useWatch,
  type UseFormReturn,
  type SubmitHandler,
} from "react-hook-form";

import { supabase } from "@/app/_libs/supabase";
import { v4 as uuidv4 } from "uuid";

// 画像URL生成の共通関数【追加】
import { getPostThumbnailUrl } from "@/app/_libs/postThumbnail";

import CategoriesSelect from "./CategoriesSelect";

import type { CreatePostRequestBody } from "@/app/_types/Post";

type Props = {
  // 新規作成か編集かを判定する
  mode: "new" | "edit";

  // 親コンポーネントからRHFの機能を受け取る
  form: UseFormReturn<CreatePostRequestBody>;

  // バリデーション成功後の送信処理
  onSubmit: SubmitHandler<CreatePostRequestBody>;

  // 記事削除処理（省略可能）
  onDelete?: () => void;

  // 操作の可否
  disabled: boolean;
};

export default function PostForm({
  mode,
  form,
  onSubmit,
  onDelete,
  disabled,
}: Props) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  // 画像のアップロード状況を管理する
  const [isUploading, setIsUploading] = useState(false);

  // フォーム内の画像キーの変更を監視する
  const thumbnailImageKey = useWatch({
    control,
    name: "thumbnailImageKey",
  });

  // 画像キーが存在する場合は公開URLを生成する【追加】
  const thumbnailImageUrl = thumbnailImageKey
    ? getPostThumbnailUrl(thumbnailImageKey)
    : null;

  // 操作中の場合はフォーム操作を制限する
  const isDisabled = disabled || isSubmitting || isUploading;

  // 画像アップロード処理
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

    // UUIDを生成して画像の保存先を指定する
    const filePath = `private/${uuidv4()}`;

    setIsUploading(true);

    try {
      // Supabase Storageに画像をアップロードする
      const { data, error } = await supabase.storage
        .from("post_thumbnail")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        alert(error.message);
        return;
      }

      // 保存された画像キーをRHFに設定する
      setValue("thumbnailImageKey", data.path, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "画像のアップロードに失敗しました",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        // 操作中や画像キーがない場合は送信を防止する
        if (isDisabled || !thumbnailImageKey) {
          e.preventDefault();
          return;
        }

        // RHFによる入力検証と送信処理
        return handleSubmit(onSubmit)(e);
      }}
      className="space-y-6"
    >
      {/* タイトル入力欄 */}
      <div>
        <label htmlFor="title">タイトル</label>

        <input
          id="title"
          type="text"
          {...register("title")}
          disabled={isDisabled}
          className="w-full rounded border p-2"
        />

        {errors.title && (
          <p className="mt-1 text-sm text-red-500">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* 内容入力欄 */}
      <div>
        <label htmlFor="content">内容</label>

        <textarea
          id="content"
          {...register("content")}
          disabled={isDisabled}
          rows={3}
          className="w-full rounded border p-2"
        />

        {errors.content && (
          <p className="mt-1 text-sm text-red-500">
            {errors.content.message}
          </p>
        )}
      </div>

      {/* サムネイル画像選択欄 */}
      <div>
        {/* 画像URLが存在する場合はプレビューを表示する【追加】 */}
        {thumbnailImageUrl && (
          <div className="mb-4">
            <p className="mb-2 text-sm text-gray-600">
              現在のサムネイル
            </p>

            <Image
              src={thumbnailImageUrl}
              alt="サムネイル画像のプレビュー"
              width={400}
              height={200}
              className="h-auto max-w-full rounded border"
            />
          </div>
        )}

        <label htmlFor="thumbnailImageKey">
          {thumbnailImageKey
            ? "サムネイルを変更"
            : "サムネイル"}
        </label>

        <input
          id="thumbnailImageKey"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          disabled={isDisabled}
          className="w-full rounded border p-2"
        />

        {/* 画像キーをRHFの管理対象にする */}
        <input
          type="hidden"
          {...register("thumbnailImageKey")}
        />

        {isUploading && <p>画像をアップロード中...</p>}

        {errors.thumbnailImageKey && (
          <p className="mt-1 text-sm text-red-500">
            {errors.thumbnailImageKey.message}
          </p>
        )}
      </div>

      {/* カテゴリー選択欄 */}
      <div>
        <p>カテゴリー</p>

        <Controller
          name="categories"
          control={control}
          render={({ field }) => (
            <CategoriesSelect
              selectedCategories={field.value}
              onChange={field.onChange}
              disabled={isDisabled}
            />
          )}
        />

        {errors.categories && (
          <p className="mt-1 text-sm text-red-500">
            カテゴリーの選択内容が正しくありません
          </p>
        )}
      </div>

      {/* 作成・更新・削除ボタン */}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={isDisabled || !thumbnailImageKey}
          className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {mode === "new" ? "作成" : "更新"}
        </button>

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