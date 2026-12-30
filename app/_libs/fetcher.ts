// SWRのキーの型
//ユニオン型とタプル型を組み合わせて、SWRのキーの型を定義することで
//認証の有無に応じて、2種類の値を受け取れるようにしている。
//前者は認証なしのGETリクエスト、後者は認証ありのGETリクエストを想定している。
export type FetchKey = string | [string, string];

// GETリクエスト用の共通fetcher
//共通fetcherはカテゴリーだけでなく、記事などのデータも取得するため、
// レスポンス型を固定できない。そこでジェネリクスを使用する。
//ジェネリクスのTは、利用する側から型を指定するための変数

//前者のTは、型変数Tを宣言する。
//後者のTは、戻り値の型を宣言している。
export const fetcher = async <T>(
  key: FetchKey,
): Promise<T> => {
  // URLと認証トークンを取り出す
  const [url, token] =
    typeof key === "string"
      ? [key, undefined]
      : key;

  // APIリクエストを送信する
  //importしたさきで、urlに代入
  const res = await fetch(url, {
    headers: token
      ? { Authorization: token }
      : {},
  });

  // リクエストに失敗した場合
  if (!res.ok) {
    throw new Error("データの取得に失敗しました");
  }

  // JSON形式のレスポンスをJavaScriptの値に変換する
  return res.json();
};