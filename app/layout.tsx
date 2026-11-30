import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import PullToRefresh from "@/components/PullToRefresh";
import { COMPANIES } from "@/lib/companies";

export const metadata: Metadata = {
  title: "投資分析レポート",
  description: `上場企業${COMPANIES.length}社の投資分析レポート。株価・時価総額・PER・PBR・配当利回り・52週位置は終値から自動で再計算し、スコアとレポート本文は決算ベースの確定値です。`,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <PullToRefresh>
          <SiteHeader />
          <main className="container">{children}</main>
          <footer className="site-footer">
            <p>レポート内の公開情報に基づく簡易評価であり、投資助言ではありません。</p>
            <p className="footer-sub">
              株価はYahoo!ファイナンスの終値をもとに自動計算しています（1時間キャッシュ）。画面を下に引っ張ると最新の株価に更新できます。ファンダメンタルズは各社の直近決算ベースの確定値です。
            </p>
          </footer>
        </PullToRefresh>
      </body>
    </html>
  );
}
