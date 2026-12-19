import { prisma } from "@/app/_libs/prisma";
import { NextResponse } from "next/server";

// 共通のバリデーションとエラー処理
import { postRequestSchema } from "@/app/_types/Post";
import { handleApiError } from "@/app/_libs/apiError";

// 共通のレスポンス型
import type {
    PostIndexResponse,
    CreatePostResponse,
} from "@/app/_types/Post";

// 記事一覧取得API（GET）
export const GET = async () => {
    try {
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
            // 作成日時の降順で取得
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
        return handleApiError(error);
    }
};

// 記事新規作成API（POST）
export const POST = async (request: Request) => {
    try {
        // リクエストのデータを取得する
        const body: unknown = await request.json();

        // Zodで入力値を検証する
        const result = postRequestSchema.safeParse(body);

        // 不正な入力値の場合はDB操作を行わない
        if (!result.success) {
            return NextResponse.json(
                { message: "記事の入力内容が不正です" },
                { status: 400 }
            );
        }

        // 検証済みのデータを取り出す
        const { title, content, categories, thumbnailUrl } = result.data;

        // 記事作成とカテゴリー登録をまとめて実行する
        const data = await prisma.$transaction(async (tx) => {

            // 記事をDBに登録する
            const post = await tx.post.create({
                data: {
                    title,
                    content,
                    thumbnailUrl,
                },
            });

            // 記事とカテゴリーの紐付けを登録する
            for (const category of categories) {
                await tx.postCategory.create({
                    data: {
                        categoryId: category.id,
                        postId: post.id,
                    },
                });
            }

            return post;
        });

        // 作成した記事のIDを返す
        return NextResponse.json<CreatePostResponse>(
            { id: data.id },
            { status: 200 }
        );

    } catch (error) {
        return handleApiError(error);
    }
};