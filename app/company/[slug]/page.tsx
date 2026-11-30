import { notFound } from "next/navigation";
import { COMPANIES, getCompany } from "@/lib/companies";
import { getPriceData } from "@/lib/prices";
import { buildTiles } from "@/lib/indicators";
import { renderReport } from "@/lib/report";
import IndicatorPanel from "@/components/IndicatorPanel";
import PriceChart from "@/components/PriceChart";

export const revalidate = 3600;

export function generateStaticParams() {
  return COMPANIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = getCompany(slug);
  if (!company) return {};
  return {
    title: `${company.name}（${company.ticker}）投資分析 | 投資分析レポート`,
    description: company.oneLiner,
  };
}

function fmtScoreDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = getCompany(slug);
  if (!company) notFound();

  const pd = await getPriceData(company);
  const tiles = buildTiles(company, pd);
  const reportHtml = renderReport(company.reportFile);
  // アナリスト予想の上昇率は、保持値（みんかぶ表示）ではなく平均目標株価 ÷ 最新終値 − 1 で再計算する（ランキングページと同一方式）
  const analystUpside = company.analyst
    ? (company.analyst.targetPrice / pd.price - 1) * 100
    : null;

  return (
    <>
      <div className="company-head">
        <div className="company-head-top">
          <div>
            <h1 className="company-name">{company.name}</h1>
            <div className="company-meta">東証プライム {company.ticker}</div>
            <div className="company-chips">
              <span className="cat-chip">{company.category}</span>
              {company.tags.map((t) => (
                <span className="tag-chip" key={t}>
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="big-score">
            <div>
              <span className="big-score-num">{company.score}</span>
              <span className="card-score-unit">点</span>
            </div>
            <span className={`score-chip verdict-${company.verdict}`}>{company.verdict}</span>
          </div>
        </div>
        <p className="oneliner">{company.oneLiner}</p>
      </div>

      <section className="section">
        <h2 className="section-title">主要指標</h2>
        <p className="section-basis">
          株価は{pd.date}終値{pd.live ? "" : "（基準値）"}・ファンダメンタルズは直近決算ベース。指標名をタップすると解説が表示されます。
        </p>
        <IndicatorPanel tiles={tiles} />
        <PriceChart weekly={pd.weekly} name={company.shortName} />
      </section>

      <section className="section">
        <h2 className="section-title">{company.segmentsTitle}</h2>
        <div className="segment-list">
          {company.segments.map((s) => (
            <div className="segment-row" key={s.name}>
              <div className="segment-head">
                <span className="segment-name">{s.name}</span>
                {s.score != null && (
                  <span className="segment-score">
                    {s.score}/10
                    <span className="segment-score-bar">
                      <span
                        className="segment-score-fill"
                        style={{ width: `${s.score * 10}%`, display: "block" }}
                      />
                    </span>
                  </span>
                )}
              </div>
              {(s.revenue || s.profit || s.margin || s.yoy) && (
                <div className="segment-figures">
                  {s.revenue && (
                    <span>
                      売上 <b>{s.revenue}</b>
                    </span>
                  )}
                  {s.profit && (
                    <span>
                      利益 <b>{s.profit}</b>
                    </span>
                  )}
                  {s.margin && (
                    <span>
                      利益率 <b>{s.margin}</b>
                    </span>
                  )}
                  {s.yoy && (
                    <span>
                      前年比（利益） <b>{s.yoy}</b>
                    </span>
                  )}
                </div>
              )}
              <p className="segment-comment">{s.comment}</p>
            </div>
          ))}
        </div>
        {company.segmentsNote && <p className="section-note">{company.segmentsNote}</p>}
      </section>

      <section className="section">
        <h2 className="section-title">スコアカード（10項目・100点満点）</h2>
        <p className="section-basis">
          スコアは{fmtScoreDate(company.scoreDate)}時点の評価です（株価・PERなどは最新終値で再計算しています）。
        </p>
        <table className="score-table">
          <tbody>
            {company.scoreBreakdown.map((item) => (
              <tr key={item.label}>
                <th style={{ fontWeight: 600 }}>{item.label}</th>
                <td className="score-num">{item.score}/10</td>
                <td className="score-bar-cell">
                  <div className="score-bar">
                    <div className="score-bar-fill" style={{ width: `${item.score * 10}%` }} />
                  </div>
                </td>
                <td className="score-comment">{item.comment ?? ""}</td>
              </tr>
            ))}
            <tr>
              <th className="score-total">総合</th>
              <td className="score-num">
                {company.score}/100
              </td>
              <td></td>
              <td>
                <span className={`score-chip verdict-${company.verdict}`}>{company.verdict}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="section">
        <h2 className="section-title">アナリスト予想（みんかぶ）</h2>
        {company.analyst ? (
          <>
            <div className="analyst-main">
              <span className={`score-chip analyst-chip-${company.analyst.rating}`}>
                {company.analyst.rating}
              </span>
              <span className="analyst-target">
                平均目標株価 <b>{company.analyst.targetPrice.toLocaleString("ja-JP")}円</b>
              </span>
              <span className={analystUpside! >= 0 ? "analyst-up" : "analyst-down"}>
                現在値から{analystUpside! >= 0 ? "+" : ""}
                {analystUpside!.toFixed(2)}%（
                {analystUpside! >= 0 ? "上昇" : "下落"}予想）
              </span>
            </div>
            <p className="analyst-breakdown">
              判断の内訳：強気買い {company.analyst.breakdown.strongBuy}人・買い{" "}
              {company.analyst.breakdown.buy}人・中立 {company.analyst.breakdown.neutral}
              人・売り {company.analyst.breakdown.sell}人・強気売り{" "}
              {company.analyst.breakdown.strongSell}人
            </p>
            <p className="section-note">
              出典：みんかぶ アナリスト予想（{company.analyst.date}時点）。目標株価は予想時点から1年後の株価予想で、現在値からの上昇率は平均目標株価と当ページの最新終値（{pd.date}終値）から計算しています。
            </p>
          </>
        ) : (
          <p className="section-note">
            みんかぶにアナリスト予想の掲載なし（アナリスト対象外のため、コンセンサスは公表されていません）。
          </p>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">レポート本文</h2>
        <div className="report-body" dangerouslySetInnerHTML={{ __html: reportHtml }} />
      </section>
    </>
  );
}
