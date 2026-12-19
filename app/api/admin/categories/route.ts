import { prisma } from "@/app/_libs/prisma";
import { NextResponse } from "next/server";

// 共通のバリデーションとエラー処理
import { categoryRequestSchema } from "@/app/_types/Category";
import { handleApiError } from "@/app/_libs/apiError";

import type {
    CategoryIndexResponse,
    CreateCategoryResponse,
} from "@/app/_types/Category";

// カテゴリー一覧取得API（GET）
export const GET = async () => {
    try {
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
            { status: 200 }
        );

    } catch (error) {
        return handleApiError(error);
    }
};

// カテゴリー新規作成API（POST）
export const POST = async (request: Request) => {
    try {
        // リクエストの入力値を検証する
        const body: unknown = await request.json();
        const result = categoryRequestSchema.safeParse(body);

        // 不正な入力値の場合は処理を終了する
        if (!result.success) {
            return NextResponse.json(
                { message: "カテゴリーの入力内容が不正です" },
                { status: 400 }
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
            { status: 201 }
        );

    } catch (error) {
        return handleApiError(error);
    }
};