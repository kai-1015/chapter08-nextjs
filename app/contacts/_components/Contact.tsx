
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// Zodでお問い合わせフォームの入力ルールを定義する
const contactSchema = z.object({
  // 名前：空白だけの入力は禁止、30文字以内
  name: z
    .string()
    .max(30, "名前は30文字以内で入力してください")
    .refine((value) => value.trim() !== "", {
      message: "お名前は必須です。",
    }),

  // メール：必須、HTML標準に近いメール形式チェック
  email: z
    .string()
    .trim()
    .min(1, "メールアドレスは必須です。")
    .refine(
      (value) =>
        value === "" ||
        z
          .email({ pattern: z.regexes.html5Email })
          .safeParse(value).success,
      {
        message: "正しいメールアドレスを入力してください。",
      }
    ),

  // 本文：空白だけの入力は禁止、500文字以内
  message: z
    .string()
    .max(500, "本文は500文字以内で入力してください。")
    .refine((value) => value.trim() !== "", {
      message: "本文は必須です。",
    }),
});

// ZodのスキーマからTypeScriptの型を生成する
type ContactFormData = z.infer<typeof contactSchema>;

export default function Contact() {
  // API送信時のエラーを管理する
  const [submitError, setSubmitError] = useState("");

  // RHFで入力値・エラー・送信中の状態を管理する
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    // ZodとRHFを連携する
    resolver: zodResolver(contactSchema),

    // 入力するたびにZodの検証結果を更新する
    mode: "onChange",

    // 入力値の初期値
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  // RHFとZodの検証を通過したときに実行される
  const onSubmit = async (data: ContactFormData) => {
    // 前回の送信エラーを消す
    setSubmitError("");

    // 第7章と同じキーでAPIに送信する
    const body = {
      name: data.name,
      email: data.email,
      message: data.message,
    };

    try {
      // お問い合わせAPIにPOSTリクエストを送信する
      const response = await fetch(
        "https://1hmfpsvto6.execute-api.ap-northeast-1.amazonaws.com/dev/contacts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      // HTTPステータスが成功でなければエラーにする
      if (!response.ok) {
        throw new Error("送信に失敗しました。");
      }

      // 成功した場合はアラート表示後に入力を消す
      alert("送信しました。");
      reset();
    } catch {
      // 送信に失敗した場合は入力内容を保持する
      setSubmitError(
        "送信中にエラーが発生しました。もう一度お試しください。"
      );
    }
  };

  // クリアボタンで入力内容とエラーを初期化する
  const handleClear = () => {
    reset();
    setSubmitError("");
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-8">
      <h1 className="mb-4 text-2xl font-bold">
        問い合わせフォーム
      </h1>

      {/*
        noValidateは付けない。

        ブラウザは送信前にtype="email"の形式を確認する。
        形式が不正なら標準の吹き出しを表示して送信を止める。

        ブラウザの検証を通過した場合は、
        RHFのhandleSubmitがZodで検証する。
      */}
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* 名前 */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-6">
          <label
            htmlFor="name"
            className="shrink-0 sm:w-40 sm:pt-3"
          >
            お名前
          </label>

          <div className="min-w-0 flex-1">
            {/* // RHFに名前の入力欄を登録する */}
            <input
              id="name"
              type="text"
              {...register("name")}
              disabled={isSubmitting}
              aria-invalid={!!errors.name}
              className="w-full rounded-md border border-gray-300 p-3"
            />

            {/* Zodが検出した名前のエラー */}
            {errors.name && (
              <p role="alert" className="text-red-500">
                {errors.name.message}
              </p>
            )}
          </div>
        </div>

        {/* メールアドレス */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-6">
          <label
            htmlFor="email"
            className="shrink-0 sm:w-40 sm:pt-3"
          >
            メールアドレス
          </label>

          <div className="min-w-0 flex-1">
            {/*  ブラウザ標準のメール形式チェックを有効にする */}
            {/* RHFにも同じ入力欄を登録する */}
            <input
              id="email"
              // ブラウザ標準のメール形式チェックを有効にする
              type="email"
              {...register("email")}
              disabled={isSubmitting}
              aria-invalid={!!errors.email}
              className="w-full rounded-md border border-gray-300 p-3"
            />

            {/* Zodによる必須・形式エラーを赤文字で表示 */}
            {errors.email && (
              <p role="alert" className="text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        {/* 本文 */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
          <label
            htmlFor="message"
            className="shrink-0 sm:w-40"
          >
            本文
          </label>

          <div className="min-w-0 flex-1">
            {/* RHFに本文の入力欄を登録する */}
            <textarea
              id="message"
              {...register("message")}
              disabled={isSubmitting}
              aria-invalid={!!errors.message}
              className="h-48 w-full rounded-md border border-gray-300 p-3"
            />

            {/* Zodが検出した本文のエラー */}
            {errors.message && (
              <p role="alert" className="text-red-500">
                {errors.message.message}
              </p>
            )}
          </div>
        </div>

        {/* 送信ボタンとクリアボタン */}
        <div className="mt-10 flex justify-center gap-4">
          <button
            type="submit"
            // API送信中は二重送信を防止する
            disabled={isSubmitting}
            className="rounded-md bg-gray-700 px-6 py-3 font-bold text-white disabled:opacity-50"
          >
            {isSubmitting ? "送信中..." : "送信"}
          </button>

          <button
            // クリアでフォームを送信しないようにする
            type="button"
            onClick={handleClear}
            disabled={isSubmitting}
            className="rounded-md bg-gray-200 px-6 py-3 text-black disabled:opacity-50"
          >
            クリア
          </button>
        </div>

        {/* API送信に失敗したときだけ表示する */}
        {submitError && (
          <p role="alert" className="mt-4 text-center text-red-500">
            {submitError}
          </p>
        )}
      </form>
    </main>
  );
}
