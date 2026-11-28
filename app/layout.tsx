// Metadata	ページのタイトルや説明文などの型
import type { Metadata } from "next";
// Geist	通常の文字向けのフォント
// Geist_Mono	文字幅が等しい等幅フォント
import { Geist, Geist_Mono } from "next/font/google";
// ./globals.css	全ページ共通のCSSを読み込む
import "./globals.css";
import Header from "./_components/Header";

// Geistフォント（通常の文字用）の設定
const geistSans = Geist({
  // CSSで使用する変数名
  variable: "--font-geist-sans",
  // 使用する文字の種類を指定（ここではラテン文字）
  subsets: ["latin"],
});

// Geist Monoフォント（等幅文字用）の設定
const geistMono = Geist_Mono({
  // CSSで使用する変数名
  variable: "--font-geist-mono",
  // 使用する文字の種類を指定
  subsets: ["latin"],
});

// Webページのタイトルや説明文など、SEOにも関係する情報
export const metadata: Metadata = {
  // ブラウザのタブなどに表示されるタイトル
  title: "Blog",
  // 検索エンジンなどが参照するページの説明文
  description: "記事一覧とお問い合わせフォームを備えたブログサイト",
};

// 全ページ共通のレイアウトを定義するコンポーネント
// childrenには、現在のURLに対応するページの内容が渡される
// LayoutProps<"/">は、ルートレイアウト用の型を表す
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // HTML文書の最上位要素
    // langはページの言語を指定（enは英語）
    // classNameではフォント変数やTailwind CSSを設定
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* 画面に表示する内容を配置するbody要素 */}
      {/* min-h-full：最小高さを親要素の100%にする */}
      <body className="min-h-full flex flex-col">
        <Header />
        {children}
      </body>
    </html>
  );
}
