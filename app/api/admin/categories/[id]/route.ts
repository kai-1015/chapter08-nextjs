//カテゴリー詳細取得API
import { prisma } from "@/app/_libs/prisma";
import { NextResponse, NextRequest } from "next/server";

//カテゴリー詳細APIのレスポンスの型
export type CategoryShowResponse = {
    category: {
        id: number,
        name: string,
        createdAt: Date,
        updatedAt: Date
    }
}

export const GET = async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) => {
    const { id } = await params

    try {
        //カテゴリー詳細をDBから取得。findUniqueを使うことで、idを元に1件だけ取得することができる。
        //findManyじゃないのは該当カテゴリーを探すわけではないので注意
        const category = await prisma.category.findUnique({
            where: {
                id: parseInt(id),
            }
        })
        if (!category) {
            return NextResponse.json({ error: 'カテゴリーが見つかりません' }, { status: 404 })
        }

        return NextResponse.json<CategoryShowResponse>({ category }, { status: 200 })
    } catch (error) {
        if (error instanceof Error)
            return NextResponse.json({ message: error.message }, { status: 400 })
    }
}

//カテゴリー更新APIの実装
//リクエスト時のbodyの型を定義
export type UpdateCategoryRequestBody = {
    name: string
}

export const PUT = async (
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) => {

    // paramsの中にidが入っているので、それを取り出す
    const { id } = await params

    try {
        //リクエストのbodyを取得
        const body: UpdateCategoryRequestBody = await request.json()

        //bodyの中から取り出す
        const { name }: UpdateCategoryRequestBody = body

        //カテゴリーをDBに更新
        const data = await prisma.category.update({
            where: {
                id: parseInt(id),
            },
            data: {
                name,
            }
        })

        //レスポンスを返す。ステータスコードは200：更新成功でもOK
        return NextResponse.json(
            { id: data.id },
            { status: 200 }
        )
    } catch (error) {
        if (error instanceof Error)
            return NextResponse.json({ message: error.message }, { status: 400 })
    }
}

//カテゴリー削除APIの実装
export const DELETE = async (
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) => {

    // paramsの中にidが入っているので、それを取り出す
    const { id } = await params

    try {
        //カテゴリーをDBから削除
        await prisma.category.delete({
            where: {
                id: parseInt(id),
            }
        })

        // 削除成功時はレスポンスボディを返さない
        return new NextResponse(null, { status: 204 });

    } catch (error) {
        if (error instanceof Error)
            return NextResponse.json({ message: error.message }, { status: 400 })
    }
}   