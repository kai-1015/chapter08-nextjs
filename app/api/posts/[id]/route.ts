import { prisma } from "@/app/_libs/prisma";
import { NextRequest, NextResponse } from "next/server";

// 共通のレスポンス型・ID検証・エラー処理
import type { PostShowResponse } from "@/app/_types/Post";
import { parseId } from "@/app/_libs/parseId";
import { handleApiError } from "@/app/_libs/apiError";

// 記事詳細取得API（GET）
export const GET = async (
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) => {
    try {
        // URLからIDを取得して検証する
        const { id } = await params;
        const numericId = parseId(id);

        // 不正なIDの場合は処理を終了する
        if (numericId === null) {
            return NextResponse.json(
                { message: "IDが不正です" },
                { status: 400 }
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
                { status: 404 }
            );
        }

        // 日時をDate型からstring型に変換する
        return NextResponse.json<PostShowResponse>(
            {
                post: {
                    ...post,
                    createdAt: post.createdAt.toISOString(),
                    updatedAt: post.updatedAt.toISOString(),
                },
            },
            { status: 200 }
        );

    } catch (error) {
        // 共通のエラー処理を使用する
        return handleApiError(error);
    }
};