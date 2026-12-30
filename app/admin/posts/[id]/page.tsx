"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";

// RHF・Zod・SWRを読み込む【追加】
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useSWR from "swr";

// 共通fetcherを読み込む【追加】
import { fetcher } from "@/app/_libs/fetcher";

import PostForm from "../_components/PostForm";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// 記事の共通スキーマ【追加】
import { postRequestSchema } from "@/app/_types/Post";

// 記事詳細レスポンス型・更新リクエスト型
import type {
  PostShowResponse,
  UpdatePostRequestBody,
} from "@/app/_types/Post";

export default function AdminPostEditPage() {
  // URLから記事IDを取得する
  const { id } = useParams<{ id: string }>();

  // 画面遷移に使用する
  const router = useRouter();

  // アクセストークンを取得する
  const { token } = useSupabaseSession();

  // 初期値を設定済みの記事IDを保持する
  const loadedPostId = useRef<string | null>(null);

  // 削除処理の状態を管理する【変更】
  const [isDeleting, setIsDeleting] = useState(false);

  // 更新・削除時のエラーを管理する
  const [submitError, setSubmitError] = useState("");

  // APIのURLを定義する【追加】
  const url = `/api/admin/posts/${id}`;

  // トークン取得後にAPIを呼び出す【追加】
  const key: [string, string] | null = token
    ? [url, token]
    : null;

  // SWRと共通fetcherによる記事詳細取得（GET）【変更】
  const { data, error, isLoading, mutate } =
    useSWR<PostShowResponse>(key, fetcher);

  // RHFによるフォーム管理【変更】
  const form = useForm<UpdatePostRequestBody>({
    resolver: zodResolver(postRequestSchema),
    defaultValues: {
      title: "",
      content: "",
      thumbnailImageKey: "",
      categories: [],
    },
  });

  // RHFから必要な機能を取り出す
  const {
    reset,
    formState: { isSubmitting },
  } = form;

  // 取得した記事情報をフォームの初期値に設定する【変更】
  useEffect(() => {
    if (!token) {
      loadedPostId.current = null;
      return;
    }

    if (!data) return;

    // 再取得による編集中の入力内容の上書きを防止する
    if (loadedPostId.current === id) return;

    const { post } = data;

    // 取得した記事情報をRHFに設定する
    reset({
      title: post.title,
      content: post.content,
      thumbnailImageKey: post.thumbnailImageKey,

      // 中間テーブルからカテゴリーIDだけを取り出す
      categories: post.postCategories.map(
        (postCategory) => ({
          id: postCategory.category.id,
        }),
      ),
    });

    // 初期値を設定した記事IDを記録する
    loadedPostId.current = id;
  }, [data, id, token, reset]);

  // 記事の更新処理（PUT）【変更】
  const onSubmit = async (
    values: UpdatePostRequestBody,
  ) => {
    // 削除中の場合は処理を中断する
    if (isDeleting) return;

    // トークンが存在しない場合は処理を中断する
    if (!token) {
      setSubmitError("ログイン情報を確認できません");
      return;
    }

    setSubmitError("");

    try {
      // 記事更新APIにPUTリクエストを送信する
      const res = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },

        // RHFで管理した入力データを送信する
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        throw new Error("記事の更新に失敗しました");
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "予期しないエラーが発生しました",
      );
      return;
    }

    // 更新後の記事情報を再取得する【追加】
    try {
      await mutate();
    } catch {
      setSubmitError(
        "更新は成功しましたが、最新情報の取得に失敗しました",
      );
    }

    // 更新成功を通知する
    alert("記事を更新しました");
  };

  // 記事の削除処理（DELETE）
  const handleDelete = async () => {
    // 更新中・削除中の操作を防止する
    if (isSubmitting || isDeleting) return;

    if (!token) {
      setSubmitError("ログイン情報を確認できません");
      return;
    }

    // 削除前の確認
    if (!confirm("本当に記事を削除しますか？")) return;

    setIsDeleting(true);
    setSubmitError("");

    try {
      // 記事削除APIにDELETEリクエストを送信する
      const res = await fetch(url, {
        method: "DELETE",
        headers: {
          Authorization: token,
        },
      });

      if (!res.ok) {
        throw new Error("記事の削除に失敗しました");
      }

      // 削除成功後は記事一覧ページに遷移する
      router.push("/admin/posts");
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
          : "記事を取得できませんでした"}
      </p>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">記事編集</h2>

      {/* 再取得時のエラー表示 */}
      {error && (
        <p className="text-red-500">
          最新の記事情報を取得できませんでした
        </p>
      )}

      {/* 更新・削除時のエラー表示 */}
      {submitError && (
        <p className="text-red-500">{submitError}</p>
      )}

      {/* 共通フォームを編集モードで再利用する【変更】 */}
      <PostForm
        mode="edit"
        form={form}
        onSubmit={onSubmit}
        onDelete={handleDelete}
        disabled={isDeleting || !token}
      />
    </div>
  );
}