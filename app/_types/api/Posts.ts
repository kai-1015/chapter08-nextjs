// 記事1件分の共通型
export type Post = {
    id: number
    title: string
    content: string
    thumbnailUrl: string
    createdAt: Date
    updatedAt: Date
    postCategories: {
        category: {
            id: number
            name: string
        }
    }[]
}

// 記事一覧取得APIのレスポンス型
export type PostIndexResponse = {
    posts: Post[]
}

// 記事詳細取得APIのレスポンス型
export type PostShowResponse = {
    post: Post
}