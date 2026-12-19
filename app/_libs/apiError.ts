import { NextResponse } from "next/server";
import { Prisma } from "@/app/generated/prisma/client";

// API共通のエラー処理
export function handleApiError(error: unknown) {

    // 不正なJSONを受け取った場合
    if (error instanceof SyntaxError) {
        return NextResponse.json(
            { message: "JSONの形式が不正です" },
            { status: 400 }
        );
    }

    // Prismaで発生したエラーを判定する
    if (error instanceof Prisma.PrismaClientKnownRequestError) {

        // 対象データが存在しない場合
        if (error.code === "P2025") {
            return NextResponse.json(
                { message: "対象データが見つかりません" },
                { status: 404 }
            );
        }

        // データが重複している場合
        if (error.code === "P2002") {
            return NextResponse.json(
                { message: "データが重複しています" },
                { status: 409 }
            );
        }

        // 存在しないカテゴリーなどを指定した場合
        if (error.code === "P2003") {
            return NextResponse.json(
                { message: "関連するデータが不正です" },
                { status: 400 }
            );
        }
    }

    // エラーの詳細はサーバー側だけで確認する
    console.error(error);

    return NextResponse.json(
        { message: "サーバーでエラーが発生しました" },
        { status: 500 }
    );
}