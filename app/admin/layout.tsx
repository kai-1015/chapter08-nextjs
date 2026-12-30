"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouteGuard } from "./_hooks/useRouteGuard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 認証状態を取得する【変更】
  const { session, isLoading } = useRouteGuard();

  const pathname = usePathname();

  const isSelected = (href: string) => {
    return pathname.includes(href);
  };

  // 認証確認中は管理画面を表示しない【追加】
  if (isLoading) {
    return <p>読み込み中...</p>;
  }

  // 未ログインの場合は管理画面を表示しない【追加】
  if (!session) {
    return null;
  }

  return (
    <>
      {/* サイドバー */}
      <aside className="fixed bg-gray-100 w-70 left-0 bottom-0 top-18">
        <Link
          href="/admin/posts"
          className={`p-4 block hover:bg-blue-100 ${isSelected("/admin/posts") && "bg-blue-100"
            }`}
        >
          記事一覧
        </Link>

        <Link
          href="/admin/categories"
          className={`p-4 block hover:bg-blue-100 ${isSelected("/admin/categories") && "bg-blue-100"
            }`}
        >
          カテゴリー一覧
        </Link>
      </aside>

      {/* メインエリア */}
      <div className="ml-70 p-4">{children}</div>
    </>
  );
}