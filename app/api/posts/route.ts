import { prisma } from "@/app/_libs/prisma";
import { NextResponse } from "next/server";

// 共通のレスポンス型・エラー処理
import type { PostIndexResponse } from "@/app/_types/Post";
import { handleApiError } from "@/app/_libs/apiError";

// 記事一覧取得API（GET）
export const GET = async () => {
    try {
        // カテゴリー情報を含めて記事一覧を取得する
        const posts = await prisma.post.findMany({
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
            // 作成日時の降順で取得する
            orderBy: {
                createdAt: "desc",
            },
        });

        // 日時をDate型からstring型に変換する
        return NextResponse.json<PostIndexResponse>(
            {
                posts: posts.map((post) => ({
                    ...post,
                    createdAt: post.createdAt.toISOString(),
                    updatedAt: post.updatedAt.toISOString(),
                })),
            },
            { status: 200 }
        );

    } catch (error) {
        // 共通のエラー処理を使用する
        return handleApiError(error);
    }
};