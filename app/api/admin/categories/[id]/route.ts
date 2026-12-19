import { prisma } from "@/app/_libs/prisma";
import { NextRequest, NextResponse } from "next/server";

// 共通のID検証・入力検証・エラー処理
import { parseId } from "@/app/_libs/parseId";
import { categoryRequestSchema } from "@/app/_types/Category";
import { handleApiError } from "@/app/_libs/apiError";

import type {
    CategoryShowResponse,
    UpdateCategoryResponse,
} from "@/app/_types/Category";

// カテゴリー詳細取得API（GET）
export const GET = async (
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) => {
    try {
        // URLからIDを取得して検証する
        const { id } = await params;
        const numericId = parseId(id);

        if (numericId === null) {
            return NextResponse.json(
                { message: "IDが不正です" },
                { status: 400 }
            );
        }

        // IDに対応するカテゴリーを取得する
        const category = await prisma.category.findUnique({
            where: {
                id: numericId,
            },
        });

        // カテゴリーが存在しない場合
        if (!category) {
            return NextResponse.json(
                { message: "カテゴリーが見つかりません" },
                { status: 404 }
            );
        }

        // 日時を文字列に変換してレスポンスを返す
        return NextResponse.json<CategoryShowResponse>(
            {
                category: {
                    ...category,
                    createdAt: category.createdAt.toISOString(),
                    updatedAt: category.updatedAt.toISOString(),
                },
            },
            { status: 200 }
        );

    } catch (error) {
        return handleApiError(error);
    }
};

// カテゴリー更新API（PUT）
export const PUT = async (
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) => {
    try {
        // URLからIDを取得して検証する
        const { id } = await params;
        const numericId = parseId(id);

        if (numericId === null) {
            return NextResponse.json(
                { message: "IDが不正です" },
                { status: 400 }
            );
        }

        // リクエストの入力値を検証する
        const body: unknown = await request.json();
        const result = categoryRequestSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { message: "カテゴリーの入力内容が不正です" },
                { status: 400 }
            );
        }

        // 検証済みのカテゴリー名を取得する
        const { name } = result.data;

        // IDに対応するカテゴリーを更新する
        const data = await prisma.category.update({
            where: {
                id: numericId,
            },
            data: {
                name,
            },
        });

        return NextResponse.json<UpdateCategoryResponse>(
            { id: data.id },
            { status: 200 }
        );

    } catch (error) {
        return handleApiError(error);
    }
};

// カテゴリー削除API（DELETE）
export const DELETE = async (
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) => {
    try {
        // URLからIDを取得して検証する
        const { id } = await params;
        const numericId = parseId(id);

        if (numericId === null) {
            return NextResponse.json(
                { message: "IDが不正です" },
                { status: 400 }
            );
        }

        // IDに対応するカテゴリーを削除する
        await prisma.category.delete({
            where: {
                id: numericId,
            },
        });

        // 削除成功時はレスポンスボディを返さない
        return new NextResponse(null, { status: 204 });

    } catch (error) {
        return handleApiError(error);
    }
};