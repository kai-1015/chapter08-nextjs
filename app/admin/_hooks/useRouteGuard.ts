import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export const useRouteGuard = () => {
  const router = useRouter();
  const { session, isLoading } = useSupabaseSession();

  useEffect(() => {
    // 認証情報の取得中は処理しない
    if (isLoading) return;

    // 未ログインの場合はログイン画面へ遷移する
    if (!session) {
      router.replace("/sign_in");
    }
  }, [router, isLoading, session]);

  // 認証状態を呼び出し元に返す【追加】
  return { session, isLoading };
};