import Link from "next/link";
import { COMPANIES, getCompany, type Company } from "@/lib/companies";
import { getPriceData } from "@/lib/prices";
import { buildTiles, type Tile } from "@/lib/indicators";

export const revalidate = 3600;

export const metadata = {
  title: "2社比較 | 投資分析レポート",
};

function Picker({
  label,
  current,
  other,
  param,
}: {
  label: string;
  current: string;
  other: string;
  param: "a" | "b";
}) {
  return (
    <div className="picker-block">
      <div className="picker-label">{label}</div>
      <div className="picker-chips">
        {COMPANIES.map((c) => {
          const params = param === "a" ? `a=${c.slug}&b=${other}` : `a=${other}&b=${c.slug}`;
          return (
            <Link
              key={c.slug}
              href={`/compare?${params}`}
              className={`picker-chip${c.slug === current ? " active" : ""}`}
            >
              {c.shortName}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function SegmentColumn({ company }: { company: Company }) {
  return (
    <div>
      <h3 style={{ fontSize: 15, marginBottom: 4 }}>
        {company.shortName}（{company.segmentsTitle}）
      </h3>
      <div className="segment-list">
        {company.segments.map((s) => (
          <div className="segment-row" key={s.name}>
            <div className="segment-head">
              <span className="segment-name">{s.name}</span>
              {s.score != null && <span className="segment-score">{s.score}/10</span>}
            </div>
            {(s.revenue || s.profit || s.margin) && (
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
              </div>
            )}
          </div>
        ))}
      </div>
      {company.segmentsNote && <p className="section-note">{company.segmentsNote}</p>}
    </div>
  );
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const sp = await searchParams;
  const a = getCompany(sp.a ?? "") ?? COMPANIES.find((c) => c.slug === "bandai")!;
  const b =
    getCompany(sp.b ?? "") && sp.b !== a.slug
      ? getCompany(sp.b ?? "")!
      : COMPANIES.find((c) => c.slug === "nintendo")!;

  const [pdA, pdB] = await Promise.all([getPriceData(a), getPriceData(b)]);
  // スコア内訳は配列の並び順ではなく項目名（label）で照合する
  const scoreMapB = new Map(b.scoreBreakdown.map((item) => [item.label, item]));
  const scoreRows: { label: string; aScore?: number; bScore?: number }[] =
    a.scoreBreakdown.map((item) => ({
      label: item.label,
      aScore: item.score,
      bScore: scoreMapB.get(item.label)?.score,
    }));
  // B側にだけある項目を末尾に追加
  b.scoreBreakdown.forEach((item) => {
    if (!scoreRows.some((r) => r.label === item.label))
      scoreRows.push({ label: item.label, bScore: item.score });
  });
  const tilesA = buildTiles(a, pdA);
  const tilesB = buildTiles(b, pdB);
  const tileMapB = new Map(tilesB.map((t) => [t.key, t]));
  const rows: { label: string; ta?: Tile; tb?: Tile }[] = tilesA.map((ta) => ({
    label: ta.label,
    ta,
    tb: tileMapB.get(ta.key),
  }));
  // B側にだけあるタイル（PSRなど）を末尾に追加
  tilesB.forEach((tb) => {
    if (!rows.some((r) => r.ta?.key === tb.key)) rows.push({ label: tb.label, tb });
  });

  return (
    <>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 14 }}>2社比較</h1>

      <Picker label="企業A" current={a.slug} other={b.slug} param="a" />
      <Picker label="企業B" current={b.slug} other={a.slug} param="b" />

      <section className="section">
        <h2 className="section-title">主要指標の比較</h2>
        <p className="section-basis">
          株価は{a.shortName}が{pdA.date}終値、{b.shortName}が{pdB.date}終値。ファンダメンタルズは直近決算ベース。
        </p>
        <table className="compare-table">
          <thead>
            <tr>
              <th className="row-head">指標</th>
              <th>
                {a.shortName}（{a.ticker}）
              </th>
              <th>
                {b.shortName}（{b.ticker}）
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th className="row-head">カテゴリ・テーマ</th>
              <td>
                <span className="cat-chip">{a.category}</span>
                <span className="compare-note">{a.tags.join("・")}</span>
              </td>
              <td>
                <span className="cat-chip">{b.category}</span>
                <span className="compare-note">{b.tags.join("・")}</span>
              </td>
            </tr>
            {rows.map((r) => (
              <tr key={r.label}>
                <th className="row-head">{r.label}</th>
                <td>
                  {r.ta ? (
                    <>
                      <span className="compare-value">{r.ta.value}</span>
                      {r.ta.badge && (
                        <>
                          {" "}
                          <span className="badge">{r.ta.badge}</span>
                        </>
                      )}
                      {r.ta.note && <span className="compare-note">{r.ta.note}</span>}
                    </>
                  ) : (
                    "―"
                  )}
                </td>
                <td>
                  {r.tb ? (
                    <>
                      <span className="compare-value">{r.tb.value}</span>
                      {r.tb.badge && (
                        <>
                          {" "}
                          <span className="badge">{r.tb.badge}</span>
                        </>
                      )}
                      {r.tb.note && <span className="compare-note">{r.tb.note}</span>}
                    </>
                  ) : (
                    "―"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section">
        <h2 className="section-title">スコア内訳の比較</h2>
        <table className="compare-table">
          <thead>
            <tr>
              <th className="row-head">項目</th>
              <th>
                {a.shortName}（総合{a.score}点・{a.verdict}）
              </th>
              <th>
                {b.shortName}（総合{b.score}点・{b.verdict}）
              </th>
            </tr>
          </thead>
          <tbody>
            {scoreRows.map((r) => (
              <tr key={r.label}>
                <th className="row-head">{r.label}</th>
                <td className="compare-value">
                  {r.aScore != null ? `${r.aScore}/10` : "―"}
                </td>
                <td className="compare-value">
                  {r.bScore != null ? `${r.bScore}/10` : "―"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section">
        <h2 className="section-title">セグメント成績の比較</h2>
        <div className="compare-segments">
          <SegmentColumn company={a} />
          <SegmentColumn company={b} />
        </div>
      </section>
    </>
  );
}
