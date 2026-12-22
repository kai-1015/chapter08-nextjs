import { prisma } from "@/app/_libs/prisma";
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/app/_libs/supabase";

// 共通のID検証・入力検証・エラー処理
import { parseId } from "@/app/_libs/parseId";
import { postRequestSchema } from "@/app/_types/Post";
import { handleApiError } from "@/app/_libs/apiError";

import type { PostShowResponse } from "@/app/_types/Post";

// 記事詳細取得API（GET）
export const GET = async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) => {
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

    // URLからIDを取得して検証する
    const { id } = await params;
    const numericId = parseId(id);

    if (numericId === null) {
      return NextResponse.json(
        { message: "IDが不正です" },
        { status: 400 },
      );
    }

    // IDに対応する記事を取得する
    const post = await prisma.post.findUnique({
      where: {
        id: numericId,
      },
      include: {
        postCategories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    // 記事が存在しない場合
    if (!post) {
      return NextResponse.json(
        { message: "記事が見つかりません" },
        { status: 404 },
      );
    }

    // 日時を文字列に変換してレスポンスを返す
    return NextResponse.json<PostShowResponse>(
      {
        post: {
          ...post,
          createdAt: post.createdAt.toISOString(),
          updatedAt: post.updatedAt.toISOString(),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};

// 記事更新API（PUT）
export const PUT = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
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

    // URLからIDを取得して検証する
    const { id } = await params;
    const numericId = parseId(id);

    if (numericId === null) {
      return NextResponse.json(
        { message: "IDが不正です" },
        { status: 400 },
      );
    }

    // リクエストの入力値を検証する
    const body: unknown = await request.json();
    const result = postRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "記事の入力内容が不正です" },
        { status: 400 },
      );
    }

    // 検証済みのデータを取り出す【変更①】
    const { title, content, categories, thumbnailImageKey } = result.data;

    // 複数のDB操作をトランザクションにまとめる
    await prisma.$transaction(async (tx) => {
      // ① 記事を更新する
      const post = await tx.post.update({
        where: {
          id: numericId,
        },
        data: {
          title,
          content,
          // 画像URLではなくStorageの画像キーを保存する【変更②】
          thumbnailImageKey,
        },
      });

      // ② 既存のカテゴリーとの紐付けを削除する
      await tx.postCategory.deleteMany({
        where: {
          postId: post.id,
        },
      });

      // ③ 新しいカテゴリーとの紐付けを登録する
      for (const category of categories) {
        await tx.postCategory.create({
          data: {
            postId: post.id,
            categoryId: category.id,
          },
        });
      }
    });

    // すべてのDB操作が成功した場合
    return NextResponse.json(
      { message: "OK" },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};


// 記事削除API（DELETE）
export const DELETE = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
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

    // URLからIDを取得して検証する
    const { id } = await params;
    const numericId = parseId(id);

    if (numericId === null) {
      return NextResponse.json(
        { message: "IDが不正です" },
        { status: 400 },
      );
    }

    // IDに対応する記事を削除する
    await prisma.post.delete({
      where: {
        id: numericId,
      },
    });

    return NextResponse.json(
      { message: "OK" },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};