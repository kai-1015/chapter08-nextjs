"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// RHFとZodを読み込む【追加】
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import PostForm from "../_components/PostForm";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// 既存の共通スキーマを読み込む【追加】
import { postRequestSchema } from "@/app/_types/Post";

// 記事作成APIのリクエスト型・レスポンス型
import type {
  CreatePostRequestBody,
  CreatePostResponse,
} from "@/app/_types/Post";

export default function AdminPostNewPage() {
  // ページ遷移に使用する
  const router = useRouter();

  // アクセストークンを取得する
  const { token } = useSupabaseSession();

  // RHFによるフォーム管理【変更】
  const form = useForm<CreatePostRequestBody>({
    resolver: zodResolver(postRequestSchema),
    defaultValues: {
      title: "",
      content: "",
      thumbnailImageKey: "",
      categories: [],
    },
  });

  // 記事登録時のエラーを管理する
  const [error, setError] = useState("");

  // 記事の新規作成処理（POST）【変更】
  const onSubmit = async (
    values: CreatePostRequestBody,
  ) => {
    // トークンが存在しない場合は処理を中断する
    if (!token) {
      setError("ログイン情報を確認できません");
      return;
    }

    setError("");

    try {
      // RHFで管理した入力データをAPIに送信する
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify(values),
      });

      // 記事登録に失敗した場合
      if (!res.ok) {
        throw new Error("記事の作成に失敗しました");
      }

      // 作成した記事のIDを取得する
      const { id }: CreatePostResponse = await res.json();

      // 記事編集ページへ遷移する
      router.push(`/admin/posts/${id}`);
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
      <h2 className="text-2xl font-bold mb-4">記事作成</h2>

      {error && <p className="text-red-500">{error}</p>}

      {/* 共通フォームにRHFの機能を渡す【変更】 */}
      <PostForm
        mode="new"
        form={form}
        onSubmit={onSubmit}
        disabled={!token}
      />
    </div>
  );
}