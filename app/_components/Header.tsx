"use client";

import Link from "next/link";
import { useSupabaseSession } from "../_hooks/useSupabaseSession";
import { supabase } from "../_libs/supabase";
import { useRouter } from "next/navigation";

export default function Header() {
  // 画面遷移に使用するHook
  const router = useRouter();

  // ログイン状態と取得状況を管理する
  const { session, isLoading } = useSupabaseSession();

  // ログアウト処理
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    // ログアウトに失敗した場合【追加】
    if (error) {
      alert("ログアウトに失敗しました");
      return;
    }

    // ログアウト成功後は公開記事一覧へ遷移する
    router.replace("/");
  };

  return (
    <header className="bg-gray-800 text-white p-6 font-bold flex justify-between items-center">
      {/* 公開記事一覧へのリンク */}
      <Link href="/" className="header-link">
        Blog
      </Link>

      {!isLoading && (
        <div className="flex items-center gap-4">
          {/* ログイン状態に関係なく表示する【変更】 */}
          <Link href="/contacts" className="header-link">
            お問い合わせ
          </Link>

          {/* ログイン状態によって表示を切り替える */}
          {session ? (
            <>
              {/* 管理者の記事一覧へ遷移する【変更】 */}
              <Link href="/admin/posts" className="header-link">
                管理画面
              </Link>

              <button onClick={handleLogout}>
                ログアウト
              </button>
            </>
          ) : (
            <Link href="/sign_in" className="header-link">
              ログイン
            </Link>
          )}
        </div>
      )}
    </header>
  );
}