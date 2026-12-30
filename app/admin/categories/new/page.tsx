"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CategoryForm from "../_components/CategoryForm";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// フォーム管理用のライブラリ【追加】
import { useForm } from "react-hook-form";

// RHFとZodを連携するためのライブラリ【追加】
import { zodResolver } from "@hookform/resolvers/zod";

// 既存の共通バリデーションを読み込む【追加】
import { categoryRequestSchema } from "@/app/_types/Category";

// カテゴリー作成APIのリクエスト型・レスポンス型
import type {
  CreateCategoryRequestBody,
  CreateCategoryResponse,
} from "@/app/_types/Category";

export default function AdminCategoryNewPage() {
  // 画面遷移に使用するHook
  const router = useRouter();

  // アクセストークンを取得する
  const { token } = useSupabaseSession();

  // RHFで入力値・バリデーション・送信状態を管理する【変更】
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateCategoryRequestBody>({
    // 既存のZodスキーマを使用する【追加】
    resolver: zodResolver(categoryRequestSchema),

    // フォームの初期値
    defaultValues: {
      name: "",
    },
  });

  // API通信時のエラーを管理する
  //・入力値の検証エラー	RHFの errors	カテゴリー名が空欄
  //・API通信・処理エラー	useState の error	DB登録失敗・認証失敗
  //入力フォームのバリデーションと、バックエンドへの通信結果は別のものであるためuseStateで管理する
  const [error, setError] = useState("");

  // カテゴリーの新規作成処理（POST）【変更】
  const onSubmit = async (data: CreateCategoryRequestBody) => {
    // 以前のエラーを初期化する
    setError("");

    // トークンが存在しない場合は処理を中断する
    if (!token) {
      setError("ログイン情報を確認できません");
      return;
    }

    try {
      // カテゴリー作成APIにPOSTリクエストを送信する
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },

        // RHFから受け取った検証済みデータを送信する【変更】
        body: JSON.stringify(data),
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
          : "予期しないエラーが発生しました",
      );
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">カテゴリー作成</h2>

      {/* API通信時のエラー表示 */}
      {error && <p className="text-red-500">{error}</p>}

      {/* 共通フォームを新規作成モードで利用する */}
      <CategoryForm
        mode="new"
        register={register}
        nameError={errors.name?.message}
        onSubmit={handleSubmit(onSubmit)}
        disabled={isSubmitting || !token}
      />
    </div>
  );
}