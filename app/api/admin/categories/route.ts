import { prisma } from "@/app/_libs/prisma";
import { NextResponse, NextRequest } from "next/server";

//カテゴリー一覧APIのレスポンスの型
export type CategroryIndexResponse = {
    categories: {
        id: number,
        name: string,
        createdAt: Date,
        updatedAt: Date
    }[]
}

export const GET = async () => {
    try {
        //カテゴリー一覧をDBから取得
        const categories = await prisma.category.findMany({
            orderBy: {
                createdAt: 'desc',
            }
        })

        //レスポンスを返す
        return NextResponse.json<CategroryIndexResponse>({ categories }, { status: 200 })

    } catch (error) {
        if (error instanceof Error)
            return NextResponse.json({ message: error.message }, { status: 400 })

    }
}

//カテゴリー新規作成APIの実装
//①カテゴリー新規作成時に送られてくるリクエストのbodyの型を定義
export type CreateCategoryRequestBody = {
    name: string
}

//②カテゴリー新規作成時に呼び出されるPOST関数の処理
export const POST = async (request: Request) => {
    try {
        //リクエストのbodyを取得
        const body: CreateCategoryRequestBody = await request.json()

        //bodyの中から取り出す
        const { name }: CreateCategoryRequestBody = body

        //カテゴリーをDBに生成
        const data = await prisma.category.create({
            data: {
                name,
            }
        })

        //レスポンスを返す。ステータスコードは201：新規登録成功でもOK
        return NextResponse.json(
            { id: data.id },
            { status: 201 }
        )

    } catch (error) {
        if (error instanceof Error)
            return NextResponse.json({ message: error.message }, { status: 400 })
    }
}   