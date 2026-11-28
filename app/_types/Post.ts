// Post.tsは「APIから取得したデータをもとに、
// どんな構造の記事データを扱うか定義するファイル」
export type Post = {
    id: number;
    title: string;
    content: string;
    thumbnailUrl: string;
    createdAt: string;
    categories: {
        id: number;
        name: string;
    }[];
};
