import { z } from "zod";
// カテゴリーの基本型
export type Category = {
    id: number;
    name: string;
};

// 日時を含むカテゴリーのAPI通信用の型
export type CategoryWithDates = Category & {
    createdAt: string;
    updatedAt: string;
};

// カテゴリー一覧取得APIのレスポンス型
export type CategoryIndexResponse = {
    categories: CategoryWithDates[];
};

// カテゴリー詳細取得APIのレスポンス型
export type CategoryShowResponse = {
    category: CategoryWithDates;
};

// カテゴリー作成APIのリクエスト型
// カテゴリー作成・更新時の入力ルール
export const categoryRequestSchema = z.object({
    name: z.string().min(1),
});

// Zodの定義からTypeScriptの型を生成する
export type CreateCategoryRequestBody = z.infer<typeof categoryRequestSchema>;

// カテゴリー更新APIのリクエスト型
export type UpdateCategoryRequestBody = CreateCategoryRequestBody;

// カテゴリー作成APIのレスポンス型
export type CreateCategoryResponse = {
    id: number;
};

// 作成と更新では同じレスポンス構造を使用する
export type UpdateCategoryResponse = CreateCategoryResponse;