"use client";

import { useState, useEffect, useRef, type SubmitEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import PostForm from "../_components/PostForm";
import type { Category } from "@/app/_types/Category";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";

// 記事詳細レスポンス型・記事更新リクエスト型
import type {
  PostShowResponse,
  UpdatePostRequestBody,
} from "../../../_types/Post";

export default function AdminPostEditPage() {
  // URLから記事IDを取得する
  const { id } = useParams<{ id: string }>();

  // 削除成功後の画面遷移に使用する
  const router = useRouter();

  // アクセストークンを取得する
  const { token } = useSupabaseSession();

  // 取得済みの記事IDを保持する
  const loadedPostId = useRef<string | null>(null);

  // 記事の入力値を管理する
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // サムネイル画像キーを管理する【変更①】
  const [thumbnailImageKey, setThumbnailImageKey] = useState("");

  // 選択済みカテゴリーを管理する
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);

  // 記事の取得状況とエラーを管理する
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // 記事の更新・削除状況とエラーを管理する
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // 記事情報の取得処理（GET）
  useEffect(() => {
    // トークンが取得できるまでAPIを呼び出さない
    if (!token) {
      loadedPostId.current = null;
      return;
    }

    // 取得済みの記事を再取得して入力内容を上書きしない
    if (loadedPostId.current === id) return;

    loadedPostId.current = null;

    const controller = new AbortController();

    const fetchPost = async () => {
      setIsLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/admin/posts/${id}`, {
          // 認証用トークンを送信する
          headers: {
            Authorization: token,
          },
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("記事を取得できませんでした");
        }

        const data: PostShowResponse = await res.json();

        // 通信が中止されていた場合はstateを更新しない
        if (controller.signal.aborted) return;

        const { post } = data;

        // 取得した記事情報をstateに保存する
        setTitle(post.title);
        setContent(post.content);

        // DBから取得した画像キーをstateに保存する【変更②】
        setThumbnailImageKey(post.thumbnailImageKey);

        // 中間テーブルからカテゴリー情報を抽出する
        setSelectedCategories(
          post.postCategories.map((postCategory) => postCategory.category),
        );

        // 記事の取得が完了したことを記録する
        loadedPostId.current = id;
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

    fetchPost();

    return () => controller.abort();
  }, [id, token]);

  // 記事の更新処理（PUT）
  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    // HTML標準のフォーム送信を防止する
    e.preventDefault();

    // 二重送信を防止する
    if (isSubmitting) return;

    // トークンが存在しない場合は処理を中断する
    if (!token) {
      setSubmitError("ログイン情報を確認できません");
      return;
    }

    // 送信開始・エラーの初期化
    setIsSubmitting(true);
    setSubmitError("");

    try {
      // 共通のリクエスト型に合わせて送信データを作成する
      const requestBody: UpdatePostRequestBody = {
        title,
        content,
        // 画像URLではなく画像キーを送信する【変更③】
        thumbnailImageKey,
        categories: selectedCategories.map((category) => ({ id: category.id })),
      };

      // IDを指定してPUTリクエストを送信する
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          // 認証用トークンを送信する
          Authorization: token,
        },
        body: JSON.stringify(requestBody),
      });

      // 記事の更新に失敗した場合
      if (!res.ok) {
        throw new Error("記事の更新に失敗しました");
      }

      // 更新成功時に通知する
      alert("記事を更新しました");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "予期しないエラーが発生しました",
      );
    } finally {
      // 送信状態を終了する
      setIsSubmitting(false);
    }
  };

  // 記事の削除処理（DELETE）
  const handleDelete = async () => {
    // 二重送信を防止する
    if (isSubmitting) return;

    // トークンが存在しない場合は処理を中断する
    if (!token) {
      setSubmitError("ログイン情報を確認できません");
      return;
    }

    // 削除確認：キャンセルされた場合は処理を終了する
    if (!confirm("本当に記事を削除しますか？")) return;

    // 送信開始・エラーの初期化
    setIsSubmitting(true);
    setSubmitError("");

    try {
      // 記事削除APIにDELETEリクエストを送信する
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
        // 認証用トークンを送信する
        headers: {
          Authorization: token,
        },
      });

      // 削除に失敗した場合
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
      // 送信状態を終了する
      setIsSubmitting(false);
    }
  };

  // 読み込み中の表示
  if (isLoading || !token) return <p>読み込み中...</p>;

  // 記事取得時のエラー表示
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">記事編集</h2>

      {/* 記事更新時のエラー表示 */}
      {submitError && <p className="text-red-500">{submitError}</p>}

      {/* 共通フォームを編集モードで再利用する */}
      <PostForm
        mode="edit"
        title={title}
        setTitle={setTitle}
        content={content}
        setContent={setContent}
        // 画像キーと更新関数を渡す【変更④】
        thumbnailImageKey={thumbnailImageKey}
        setThumbnailImageKey={setThumbnailImageKey}
        selectedCategories={selectedCategories}
        setSelectedCategories={setSelectedCategories}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
        disabled={isSubmitting || !token}
      />
    </div>
  );
}