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