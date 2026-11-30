import Link from "next/link";
import { COMPANIES } from "@/lib/companies";

export const revalidate = 3600;

export default function Home() {
  return (
    <>
      <p className="page-lead">
        {COMPANIES.length}社の投資分析レポートです。株価・時価総額・PER・PBR・配当利回り・52週位置は最新の終値から自動で再計算しています。スコアとレポート本文は決算ベースの確定値です。
      </p>
      <div className="company-list">
        {COMPANIES.map((c) => (
          <Link key={c.slug} href={`/company/${c.slug}`} className="company-row">
            <span className="row-main">
              <span className="row-name-line">
                <span className="row-name">{c.shortName}</span>
                <span className="row-ticker">{c.ticker}</span>
              </span>
              <span className="row-chips">
                <span className="cat-chip">{c.category}</span>
              </span>
            </span>
            <span className={`score-chip verdict-${c.verdict}`}>
              {c.score}点・{c.verdict}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
