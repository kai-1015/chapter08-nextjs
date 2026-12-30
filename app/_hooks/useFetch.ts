"use client";

import useSWR from "swr";
import { fetcher, type FetchKey } from "@/app/_libs/fetcher";

// 認証付きAPIで使用する型
type AuthOptions = {
  token: string | null;
};

// SWRと共通fetcherをまとめたGET用カスタムHook
export function useFetch<T>(url: string, auth?: AuthOptions) {
  // 認証の有無に応じてキーを生成する
  const key: FetchKey | null = auth === undefined
    ? url
    : auth.token
      ? [url, auth.token]
      : null;

  // SWRの機能をそのまま返す
  return useSWR<T, Error>(key, fetcher<T>);
}