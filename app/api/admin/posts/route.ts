import { prisma } from '@/app/_libs/prisma';
import { NextResponse } from "next/server";

// 記事一覧取得APIのレスポンスの型
import type { PostIndexResponse } from "@/app/_types/api/Posts";

//記事一覧の取得： GETという命名にすることで、GETリクエストの時にこの関数が呼ばれる
export const GET = async () => {
    try {
        const posts = await prisma.post.findMany({
            include: {
                // カテゴリーも含めて取得
                postCategories: {
                    include: {
                        category: {
                            // カテゴリーのidとnameだけ取得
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
                createdAt: 'desc',
            },
        })
        return NextResponse.json({ posts });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

//記事新規作成のためのPOSTリクエストの処理  
//投稿作成時に送られてくるリクエストのbodyの型を定義　
export type CreatePostRequestBody = {
    title: string,
    content: string,
    categories: { id: number }[],
    thumbnailUrl: string
}

//投稿作成APIのレスポンスの型 フロントエンドへ返す情報の型を定義
export type CreatePostResponse = {
    id: number
}

//POSTという命名にすることで、POSTリクエストの時にこの関数が呼ばれる
export const POST = async (request: Request) => {
    try {
        // リクエストのbodyを取得
        const body: CreatePostRequestBody = await request.json()

        // bodyの中から取り出す
        const { title, content, categories, thumbnailUrl } = body

        // 投稿をDBに生成　先に作成することで、記事のidを取得し、後で中間テーブルに登録するために使う
        const data = await prisma.post.create({
            data: {
                title,
                content,
                thumbnailUrl,
            }
        })

        //記事とカテゴリーの中間テーブルのレコードをDBに生成
        //本来複数同時生成にはcreateManyを使うが、sqliteでは使えないため、for文で1件ずつ生成する
        for (const category of categories) {
            await prisma.postCategory.create({
                data: {
                    categoryId: category.id,
                    postId: data.id,
                }
            })
        }
        // レスポンスを返す
        return NextResponse.json<CreatePostResponse>({
            id: data.id
        })
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ message: error.message }, { status: 400 })
        }

    }
}