import Link from "next/link";
import { COMPANIES } from "@/lib/companies";
import { getPriceData } from "@/lib/prices";
import { buildTiles } from "@/lib/indicators";

export const revalidate = 3600;

export default async function Home() {
  const data = await Promise.all(
    COMPANIES.map(async (c) => {
      const pd = await getPriceData(c);
      const tiles = buildTiles(c, pd);
      const find = (k: string) => tiles.find((t) => t.key === k);
      return { c, pd, price: find("price"), per: find("perForecast"), yld: find("yield") };
    })
  );

  return (
    <>
      <h1 style={{ fontSize: 22, fontWeight: 800 }}>企業一覧</h1>
      <p className="page-lead">
        6社の投資分析レポートです。株価・時価総額・PER・PBR・配当利回り・52週位置は最新の終値から自動で再計算しています。スコアとレポート本文は決算ベースの確定値です。
      </p>
      <div className="card-grid">
        {data.map(({ c, pd, price, per, yld }) => (
          <Link key={c.slug} href={`/company/${c.slug}`} className="company-card">
            <div className="card-head">
              <div>
                <div className="card-name">{c.shortName}</div>
                <div className="card-ticker">東証 {c.ticker}</div>
                <div className="card-chips">
                  <span className="cat-chip">{c.category}</span>
                </div>
              </div>
              <div className="card-score">
                <div>
                  <span className="card-score-num">{c.score}</span>
                  <span className="card-score-unit">点</span>
                </div>
                <span className={`score-chip verdict-${c.verdict}`}>{c.verdict}</span>
              </div>
            </div>
            <p className="card-oneliner">{c.oneLiner}</p>
            <div className="card-metrics">
              <span>
                株価 <b>{price?.value}</b>
              </span>
              <span>
                PER（予想） <b>{per?.value}</b>
              </span>
              <span>
                利回り <b>{yld?.value}</b>
              </span>
              <span>{pd.date} 終値</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
