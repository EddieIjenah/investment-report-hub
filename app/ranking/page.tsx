import Link from "next/link";
import { COMPANIES } from "@/lib/companies";
import { getPriceData } from "@/lib/prices";
import RankingTabs from "@/components/RankingTabs";

export const revalidate = 3600;

export const metadata = {
  title: "ランキング | 投資分析レポート",
};

function fmtPrice(n: number): string {
  return n.toLocaleString("ja-JP", { maximumFractionDigits: 1 });
}

function fmtPct(n: number): string {
  return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
}

export default async function RankingPage() {
  // 総合点ランキング：スコア降順、同点は証券コード順で安定させる
  const byScore = [...COMPANIES].sort(
    (a, b) => b.score - a.score || (a.ticker < b.ticker ? -1 : 1)
  );

  // アナリスト予想ランキング：みんかぶ平均目標株価 ÷ ハブの最新終値 − 1 の降順
  // （みんかぶ表示の乖離率ではなく、ハブが取得した終値から計算する）
  const withAnalyst = COMPANIES.filter((c) => c.analyst != null);
  const priceList = await Promise.all(withAnalyst.map((c) => getPriceData(c)));
  const analystRows = withAnalyst
    .map((company, i) => {
      const pd = priceList[i];
      const upside = (company.analyst!.targetPrice / pd.price - 1) * 100;
      return { company, pd, upside };
    })
    .sort((x, y) => y.upside - x.upside);
  const noAnalyst = COMPANIES.filter((c) => c.analyst == null);

  const scorePanel = (
    <section className="section">
      <h2 className="section-title">総合点ランキング</h2>
      <p className="section-basis">
        ハブの総合スコア（100点満点）の高い順です。同点の場合は証券コード順に並べています。スコアは決算ベースの確定値です。
      </p>
      <div className="company-list">
        {byScore.map((c, i) => (
          <Link key={c.slug} href={`/company/${c.slug}`} className="company-row">
            <span className="rank-num">{i + 1}</span>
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
    </section>
  );

  const analystPanel = (
    <section className="section">
      <h2 className="section-title">アナリスト予想ランキング</h2>
      <p className="section-basis">
        みんかぶのアナリスト平均目標株価が、ハブの最新終値から何%上昇するか（平均目標株価
        ÷ 現在値 − 1）の高い順です。現在値は各行に日付付きで表示した終値で、企業ページの表示と一致します。アナリスト予想の出典はみんかぶ（
        {withAnalyst[0]?.analyst?.date}時点）です。
      </p>
      <div className="company-list">
        {analystRows.map(({ company: c, pd, upside }, i) => (
          <Link key={c.slug} href={`/company/${c.slug}`} className="company-row">
            <span className="rank-num">{i + 1}</span>
            <span className="row-main">
              <span className="row-name-line">
                <span className="row-name">{c.shortName}</span>
                <span className="row-ticker">{c.ticker}</span>
              </span>
              <span className="row-chips">
                <span className={`score-chip chip-sm analyst-chip-${c.analyst!.rating}`}>
                  {c.analyst!.rating}
                </span>
              </span>
            </span>
            <span className="rank-values">
              <span className={upside >= 0 ? "rank-upside up" : "rank-upside down"}>
                {fmtPct(upside)}
              </span>
              <span className="rank-prices">
                目標株価 {c.analyst!.targetPrice.toLocaleString("ja-JP")}円 ／ 現在値{" "}
                {fmtPrice(pd.price)}円（{pd.date}終値）
              </span>
            </span>
          </Link>
        ))}
      </div>
      {noAnalyst.length > 0 && (
        <p className="section-note">
          {noAnalyst.map((c) => `${c.name}（${c.ticker}）`).join("、")}
          は、みんかぶにアナリスト予想の掲載がないため、このランキングには含まれていません。
        </p>
      )}
    </section>
  );

  return (
    <>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 14 }}>ランキング</h1>
      <RankingTabs scorePanel={scorePanel} analystPanel={analystPanel} />
    </>
  );
}
