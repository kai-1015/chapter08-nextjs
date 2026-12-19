import { prisma } from '@/app/_libs/prisma'
import { NextRequest, NextResponse } from 'next/server'

// 投稿一覧APIのレスポンスの型
import type { PostShowResponse } from '@/app/_types/api/Posts'

export const GET = async (
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) => {
    const { id } = await params

    try {
        const post = await prisma.post.findUnique({
            where: {
                id: parseInt(id),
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
        })
        if (!post) {
            return NextResponse.json(
                { error: '記事が見つかりません' }, { status: 404 })
        }
        return NextResponse.json<PostShowResponse>({ post }, { status: 200 })
    } catch (error) {
        if (error instanceof Error)
            return NextResponse.json({ message: error.message }, { status: 400 })
    }
}


//記事更新のためのAPI実装
//①記事の更新時に送られてくるリクエストのbodyの型を定義
export type UpdatePostRequestBody = {
    title: string,
    content: string,
    categories: { id: number }[],
    thumbnailUrl: string
}

//②記事更新時に呼び出されるPUT関数の処理
export const PUT = async (
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) => {

    // paramsの中にidが入っているので、それを取り出す。そして更新する記事を特定
    const { id } = await params

    // リクエストのbodyを取得
    const { title, content, categories, thumbnailUrl }: UpdatePostRequestBody = await request.json()
    try {
        //idを指定して、update()で記事を更新する
        const post = await prisma.post.update({
            where: {
                id: parseInt(id),
            },
            data: {
                title,
                content,
                thumbnailUrl,
            },
        })

        //一旦記事とカテゴリーの中間テーブルを削除して、再度登録することで、記事とカテゴリーの紐付けを更新する
        await prisma.postCategory.deleteMany({
            where: {
                postId: parseInt(id),
            }
        })

        for (const category of categories) {
            await prisma.postCategory.create({
                data: {
                    postId: post.id,
                    categoryId: category.id,
                }
            })
        }

        // レスポンスを返す
        return NextResponse.json({ message: 'OK' }, { status: 200 })

    } catch (error) {
        if (error instanceof Error)
            return NextResponse.json({ message: error.message }, { status: 400 })
    }
}

//記事削除のためのAPI実装
//DELETEという命名にすることで、DELETEリクエストの時にこの関数が呼ばれる
export const DELETE = async (
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) => {
    // paramsの中にidが入っているので、それを取り出す。そして削除する記事を特定
    const { id } = await params

    try {
        //idを指定して、delete()で記事を削除する
        await prisma.post.delete({
            where: {
                id: parseInt(id),
            },
        })

        // レスポンスを返す
        return NextResponse.json({ message: 'OK' }, { status: 200 })
    } catch (error) {
        if (error instanceof Error)
            return NextResponse.json({ message: error.message }, { status: 400 })
    }
}   