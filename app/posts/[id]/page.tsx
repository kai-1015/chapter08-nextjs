import PostDetail from "./PostDetail";

// 記事詳細ページを表示する関数コンポーネント
//params:引数であり、分割代入でオブジェクトからparamsを取出している
//「: PageProps」:Next.jsに用意されている型ヘルパーで
// ルートを指定することでそのルートに対応したparamsの型を提供してくれる。
//ただ、自分で型を作成し定義することもできる（参考書のP.582参照）
// paramsへのアクセスは非同期であることに注意
export default async function PostDetailPage({
    params
}: PageProps<"/posts/[id]">) {

    // URLから記事IDを取得する
    // Next.jsのparamsはPromiseなので、awaitで値を取り出す
    // 例：/posts/2 → id = "2"（文字列）
    const { id } = await params;

    // 取得したIDをpropsとしてPostDetailに渡す
    // PostDetailがIDに対応した記事を取得・表示する
    return <PostDetail id={id} />;
}
