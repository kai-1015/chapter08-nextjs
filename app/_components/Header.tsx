//Next.js独自のLinkコンポーネントを設定
import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-gray-500 text-white">
      <div className="flex flex-row items-center justify-between px-6 py-4">
        <h1 className="font-bold">
          {/* Link to=ではなく下記をつかう */}
          <Link href="/">BLOG</Link>
        </h1>

        <nav aria-label="メインナビゲーション">
          <Link href="/contacts">
            お問い合わせ
          </Link>
        </nav>
      </div>
    </header>
  );
}