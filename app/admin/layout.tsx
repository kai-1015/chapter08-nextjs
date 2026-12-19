import Sidebar from "@/app/_components/Sidebar";
import { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        //サイドバーとページ本体を横並びにする
        <div className="flex min-h-screen">
            {/*  サイドバーを表示する */}
            <Sidebar />
            {/*  ページ本体を表示する flex-1：sidebar残りの横幅をすべて使う */}
            <main className="flex-1 p-6">
                {children}
            </main>
        </div>
    );
}