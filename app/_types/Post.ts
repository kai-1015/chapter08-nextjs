// 前：Post.tsは「APIから取得したデータをもとに、
// どんな構造の記事データを扱うか定義するファイル」
// 現在：フロントエンド・バックエンド共通の記事型
export type Post = {
    id: number
    title: string
    content: string
    thumbnailUrl: string

    // JSON通信に合わせて文字列型にする
    createdAt: string
    updatedAt: string

    // 記事に関連するカテゴリー情報
    postCategories: {
        category: {
            id: number
            name: string
        }
    }[]
}

// 記事一覧取得APIのレスポンス型：記事一覧であるため配列型
export type PostIndexResponse = {
    posts: Post[]
}

// 記事詳細取得APIのレスポンス型
export type PostShowResponse = {
    post: Post
}