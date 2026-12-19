// 共通のカテゴリー型を読み込む
import type { Category } from "./Category";
import { z } from "zod";

// API通信で使用する記事1件分の共通型
export type Post = {
    id: number;
    title: string;
    content: string;
    thumbnailUrl: string;

    // JSON通信では日時が文字列になる
    createdAt: string;
    updatedAt: string;

    // 記事とカテゴリーの関連情報
    // 共通のカテゴリー型を使用する
    postCategories: {
        id: number;
        category: Category;
    }[];
};

// 記事一覧取得APIのレスポンス型
export type PostIndexResponse = {
    posts: Post[];
};

// 記事詳細取得APIのレスポンス型
export type PostShowResponse = {
    post: Post;
};

// 記事作成・更新時の入力ルール
export const postRequestSchema = z.object({
    title: z.string().min(1),
    content: z.string().min(1),
    thumbnailUrl: z.string().url(),
    categories: z.array(
        z.object({
            id: z.number().int().positive().max(2147483647),
        })
    ),
});

// Zodの定義からTypeScriptの型を生成する
export type CreatePostRequestBody = z.infer<typeof postRequestSchema>;

// 記事新規作成APIのレスポンス型
export type CreatePostResponse = {
    id: number;
};

// 記事更新APIのリクエスト型
// 新規作成と更新では送信するデータ構造が同じため再利用する
export type UpdatePostRequestBody = CreatePostRequestBody;