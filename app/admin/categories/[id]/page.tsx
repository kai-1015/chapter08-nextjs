"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useSWR from "swr";

import CategoryForm from "../_components/CategoryForm";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// 共通fetcherを読み込む【変更】
import { fetcher } from "@/app/_libs/fetcher";

// カテゴリーの共通スキーマ
import { categoryRequestSchema } from "@/app/_types/Category";

// カテゴリー詳細レスポンス型・更新リクエスト型
import type {
  CategoryShowResponse,
  UpdateCategoryRequestBody,
} from "@/app/_types/Category";

export default function AdminCategoryEditPage() {
  // URLからカテゴリーIDを取得する
  const { id } = useParams<{ id: string }>();

  // 画面遷移に使用する
  const router = useRouter();

  // アクセストークンを取得する
  const { token } = useSupabaseSession();

  // 初期値を設定済みのカテゴリーIDを保持する
  const loadedCategoryId = useRef<string | null>(null);

  // 削除処理の状態を管理する
  const [isDeleting, setIsDeleting] = useState(false);

  // 更新・削除時のエラーを管理する
  const [submitError, setSubmitError] = useState("");

  // APIのURLを定義する
  const url = `/api/admin/categories/${id}`;

  // トークン取得後にAPIを呼び出す
  const key: [string, string] | null = token
    ? [url, token]
    : null;

  // SWRと共通fetcherによるカテゴリー詳細取得（GET）【変更】
  const { data, error, isLoading, mutate } =
    useSWR<CategoryShowResponse>(key, fetcher);

  // RHFによるフォーム管理
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateCategoryRequestBody>({
    resolver: zodResolver(categoryRequestSchema),
    defaultValues: {
      name: "",
    },
  });

  // 取得したカテゴリー名をフォームの初期値に設定する
  useEffect(() => {
    if (!token) {
      loadedCategoryId.current = null;
      return;
    }

    if (!data) return;

    // 再取得による編集中の入力内容の上書きを防止する
    if (loadedCategoryId.current === id) return;

    reset({
      name: data.category.name,
    });

    loadedCategoryId.current = id;
  }, [data, id, token, reset]);

  // カテゴリー更新処理（PUT）
  const onSubmit = async (
    values: UpdateCategoryRequestBody,
  ) => {
    // 削除中の場合は処理を中断する
    if (isDeleting) return;

    // 認証情報が存在しない場合は処理を中断する
    if (!token) {
      setSubmitError("ログイン情報を確認できません");
      return;
    }

    setSubmitError("");

    try {
      // カテゴリー更新APIにリクエストを送信する
      const res = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        throw new Error("カテゴリーの更新に失敗しました");
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "予期しないエラーが発生しました",
      );
      return;
    }

    // 更新後の情報を再取得する
    try {
      await mutate();
    } catch {
      setSubmitError(
        "更新は成功しましたが、最新情報の取得に失敗しました",
      );
    }

    // 更新成功を通知する
    alert("カテゴリーを更新しました");
  };

  // カテゴリー削除処理（DELETE）
  const handleDelete = async () => {
    // 更新中・削除中の操作を防止する
    if (isSubmitting || isDeleting) return;

    // 認証情報が存在しない場合は処理を中断する
    if (!token) {
      setSubmitError("ログイン情報を確認できません");
      return;
    }

    // 削除前の確認
    if (!confirm("本当にカテゴリーを削除しますか？")) return;

    setIsDeleting(true);
    setSubmitError("");

    try {
      // カテゴリー削除APIにリクエストを送信する
      const res = await fetch(url, {
        method: "DELETE",
        headers: {
          Authorization: token,
        },
      });

      if (!res.ok) {
        throw new Error("カテゴリーの削除に失敗しました");
      }

      // 削除成功後はカテゴリー一覧へ遷移する
      router.push("/admin/categories");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "予期しないエラーが発生しました",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // 読み込み中の表示
  if (isLoading || !token) return <p>読み込み中...</p>;

  // 初回取得に失敗した場合の表示
  if (!data) {
    return (
      <p className="text-red-500">
        {error instanceof Error
          ? error.message
          : "カテゴリーを取得できませんでした"}
      </p>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">
        カテゴリー編集
      </h2>

      {/* 再取得時のエラー表示 */}
      {error && (
        <p className="text-red-500">
          最新のカテゴリー情報を取得できませんでした
        </p>
      )}

      {/* 更新・削除時のエラー表示 */}
      {submitError && (
        <p className="text-red-500">{submitError}</p>
      )}

      {/* 共通フォームを編集モードで再利用する */}
      <CategoryForm
        mode="edit"
        register={register}
        nameError={errors.name?.message}
        onSubmit={handleSubmit(onSubmit)}
        onDelete={handleDelete}
        disabled={isSubmitting || isDeleting || !token}
      />
    </div>
  );
}