"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {

    // 現在開いてるページのURLのパスを取得
    const pathname = usePathname();

    return (
        <div className="w-64 shrink-0 bg-gray-100">

            {/* 記事関連のページを開いている場合は背景を青色にする */}
            <Link
                href="/admin/posts"
                className={`block py-2 px-4 ${pathname.startsWith("/admin/posts")
                    ? "bg-blue-200"
                    : "hover:bg-gray-200"
                    }`}
            >
                記事一覧
            </Link>

            <Link
                href="/admin/categories"
                className={`block py-2 px-4 ${pathname.startsWith("/admin/categories")
                    ? "bg-blue-200"
                    : "hover:bg-gray-200"
                    }`}
            >
                カテゴリー一覧
            </Link>
        </div>
    )
}