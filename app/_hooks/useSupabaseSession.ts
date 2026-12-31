"use client";

import { supabase } from "@/app/_libs/supabase";
import type { Session } from "@supabase/supabase-js";
import { useState, useEffect } from "react";

export const useSupabaseSession = () => {
  // ログイン状態を管理する
  // undefined：確認中
  // null：未ログイン
  // Session：ログイン中
  const [session, setSession] = useState<
    Session | null | undefined
  >(undefined);

  useEffect(() => {
    // 初期セッションの取得と認証状態の変化を監視する
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    // コンポーネントのアンマウント時に監視を解除する
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // セッションからアクセストークンを取得する
  const token = session?.access_token ?? null;

  // 他のコンポーネントで使用できるように返す
  return {
    session,
    isLoading: session === undefined,
    token,
  };
};