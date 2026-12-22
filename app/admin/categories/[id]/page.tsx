"use client";

import { useState, useEffect, useRef, type SubmitEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import CategoryForm from "../_components/CategoryForm";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// カテゴリー詳細レスポンス型・更新リクエスト型
import type {
  CategoryShowResponse,
  UpdateCategoryRequestBody,
} from "@/app/_types/Category";

export default function AdminCategoryEditPage() {
  // URLからカテゴリーIDを取得する
  const { id } = useParams<{ id: string }>();

  // 削除成功後の画面遷移に使用する
  const router = useRouter();

  // アクセストークンを取得する【追加】
  const { token } = useSupabaseSession();

  // 取得済みのカテゴリーIDを保持する【追加】
  const loadedCategoryId = useRef<string | null>(null);

  // カテゴリー名を管理する
  const [name, setName] = useState("");

  // データの取得状況とエラーを管理する
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // 更新・削除の送信状況とエラーを管理する
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // カテゴリー詳細取得（GET）
  useEffect(() => {
    // トークンが取得できるまでAPIを呼び出さない【追加】
    if (!token) {
      loadedCategoryId.current = null;
      return;
    }

    // 取得済みのカテゴリーを再取得して入力内容を上書きしない【追加】
    if (loadedCategoryId.current === id) return;

    loadedCategoryId.current = null;

    const controller = new AbortController();

    const fetchCategory = async () => {
      setIsLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/admin/categories/${id}`, {
          // 認証用トークンを送信する【追加】
          headers: {
            Authorization: token,
          },
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("カテゴリーを取得できませんでした");
        }

        const data: CategoryShowResponse = await res.json();

        // 通信が中止されていた場合は処理を終了する
        if (controller.signal.aborted) return;

        setName(data.category.name);

        // カテゴリーの取得が完了したことを記録する【追加】
        loadedCategoryId.current = id;
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "予期しないエラーが発生しました",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchCategory();

    // ページを離れたときやトークン変更時に通信を中止する
    return () => controller.abort();
  }, [id, token]);

  // カテゴリー更新処理（PUT）
  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    // HTML標準のフォーム送信を防止する
    e.preventDefault();

    // 二重送信を防止する
    if (isSubmitting) return;

    // トークンが存在しない場合は処理を中断する【追加】
    if (!token) {
      setSubmitError("ログイン情報を確認できません");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      // 共通型に合わせて送信データを作成する
      const requestBody: UpdateCategoryRequestBody = {
        name,
      };

      // カテゴリー更新APIにPUTリクエストを送信する
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          // 認証用トークンを送信する【追加】
          Authorization: token,
        },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        throw new Error("カテゴリーの更新に失敗しました");
      }

      // 更新成功を通知する
      alert("カテゴリーを更新しました");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "予期しないエラーが発生しました",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // カテゴリー削除処理（DELETE）
  const handleDelete = async () => {
    // 二重送信を防止する
    if (isSubmitting) return;

    // トークンが存在しない場合は処理を中断する【追加】
    if (!token) {
      setSubmitError("ログイン情報を確認できません");
      return;
    }

    // 削除前の確認
    if (!confirm("本当にカテゴリーを削除しますか？")) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      // カテゴリー削除APIにDELETEリクエストを送信する
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        // 認証用トークンを送信する【追加】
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
      setIsSubmitting(false);
    }
  };

  // 読み込み中の表示
  if (isLoading || !token) return <p>読み込み中...</p>;

  // カテゴリー取得時のエラー表示
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">カテゴリー編集</h2>

      {/* 更新・削除時のエラー表示 */}
      {submitError && <p className="text-red-500">{submitError}</p>}

      {/* 共通フォームを編集モードで再利用する */}
      <CategoryForm
        mode="edit"
        name={name}
        setName={setName}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
        disabled={isSubmitting || !token}
      />
    </div>
  );
}
