import { prisma } from "@/app/_libs/prisma";
import { NextResponse } from "next/server";
import { supabase } from "@/app/_libs/supabase";

// 共通のバリデーションとエラー処理
import { categoryRequestSchema } from "@/app/_types/Category";
import { handleApiError } from "@/app/_libs/apiError";

import type {
  CategoryIndexResponse,
  CreateCategoryResponse,
} from "@/app/_types/Category";

// カテゴリー一覧取得API（GET）
export const GET = async (request: Request) => {
  try {
    // リクエストヘッダーからトークンを取得する
    const token = request.headers.get("Authorization");

    // トークンが存在しない場合は処理を終了する
    if (!token) {
      return NextResponse.json(
        { message: "トークンがありません" },
        { status: 400 },
      );
    }

    // Supabaseでトークンを検証する
    const { error } = await supabase.auth.getUser(token);

    // トークンが無効な場合はDB操作を行わない
    if (error) {
      return NextResponse.json(
        { message: "認証に失敗しました" },
        { status: 400 },
      );
    }

    // カテゴリー一覧をDBから取得する
    const categories = await prisma.category.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    // 日時を文字列に変換してレスポンスを返す
    return NextResponse.json<CategoryIndexResponse>(
      {
        categories: categories.map((category) => ({
          ...category,
          createdAt: category.createdAt.toISOString(),
          updatedAt: category.updatedAt.toISOString(),
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};

// カテゴリー新規作成API（POST）
export const POST = async (request: Request) => {
  try {
    // リクエストヘッダーからトークンを取得する
    const token = request.headers.get("Authorization");

    // トークンが存在しない場合は処理を終了する
    if (!token) {
      return NextResponse.json(
        { message: "トークンがありません" },
        { status: 400 },
      );
    }

    // Supabaseでトークンを検証する
    const { error } = await supabase.auth.getUser(token);

    // トークンが無効な場合はDB操作を行わない
    if (error) {
      return NextResponse.json(
        { message: "認証に失敗しました" },
        { status: 400 },
      );
    }

    // リクエストの入力値を検証する
    const body: unknown = await request.json();
    const result = categoryRequestSchema.safeParse(body);

    // 不正な入力値の場合は処理を終了する
    if (!result.success) {
      return NextResponse.json(
        { message: "カテゴリーの入力内容が不正です" },
        { status: 400 },
      );
    }

    // 検証済みのカテゴリー名を取得する
    const { name } = result.data;

    // カテゴリーをDBに登録する
    const data = await prisma.category.create({
      data: {
        name,
      },
    });

    // 作成したカテゴリーのIDを返す
    return NextResponse.json<CreateCategoryResponse>(
      { id: data.id },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};