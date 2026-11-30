import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "指標の見方 | 投資分析レポート",
};

type Indicator = {
  name: string;
  sub?: string;
  formula: string;
  catchphrase: string;
  desc: ReactNode;
  bench: string;
  example: ReactNode;
};

type Group = {
  title: string;
  items: Indicator[];
};

const GROUPS: Group[] = [
  {
    title: "1. 株価は割安？",
    items: [
      {
        name: "PER",
        sub: "株価収益率",
        formula: "株価 ÷ EPS",
        catchphrase: "「利益の何年分、前払いしてる？」",
        desc: "今の利益が続くと仮定して、投資したお金を回収するのに何年かかるかの目安。低いほど割安、高いほど将来の成長への期待が値段に入っている。",
        bench: "目安：15倍前後が平均",
        example: (
          <>
            例：古河電工 <b>10.9倍</b>／味の素 <b>29.0倍</b>
          </>
        ),
      },
      {
        name: "PBR",
        sub: "株価純資産倍率",
        formula: "株価 ÷ BPS",
        catchphrase: "「解散価値の何倍で買ってる？」",
        desc: "会社の純資産（解散したときに残る価値）と株価の比べ方。1倍を割ると理論上は割安。ただし稼ぐ力が弱い会社は1倍割れが常態化する。",
        bench: "目安：1倍が節目",
        example: (
          <>
            例：味の素 <b>5.12倍</b>（成長株の値段）
          </>
        ),
      },
      {
        name: "PSR",
        sub: "株価売上高倍率",
        formula: "時価総額 ÷ 売上高",
        catchphrase: "「利益はまだない。でも売上は本物」",
        desc: "利益が出ていない成長企業を値付けするときの物差し。売上の何倍の値段が付いているかを見る。低いほど、売上に対して株価が控えめ。",
        bench: "目安：低いほど控えめな値付け",
        example: (
          <>
            例：味の素 <b>約2.5倍</b>
          </>
        ),
      },
    ],
  },
  {
    title: "2. 稼ぐ力は？",
    items: [
      {
        name: "ROE",
        sub: "自己資本利益率",
        formula: "純利益 ÷ 自己資本",
        catchphrase: "「株主のお金、どれだけ働かせてる？」",
        desc: (
          <>
            株主から預かったお金で、どれだけ効率よく利益を生んだか。効率の良さを見る代表指標。借金を増やしても上がるので、
            <span className="guide-hl">自己資本比率</span>とセットで見る。
          </>
        ),
        bench: "目安：8%で合格／15%以上で優秀",
        example: (
          <>
            例：アドバンテスト <b>57.6%</b> は別格
          </>
        ),
      },
      {
        name: "ROA",
        sub: "総資産利益率",
        formula: "利益 ÷ 総資産",
        catchphrase: "「会社の全財産で、どれだけ稼げてる？」",
        desc: (
          <>
            借金も含めた会社全体の資産でどれだけ稼いだか。
            <span className="guide-hl">ROE</span>
            より「実力」に近い数字で、資産の重い会社（工場・店舗）ほど低く出やすい。
          </>
        ),
        bench: "目安：5%以上で優秀",
        example: (
          <>
            例：アドバンテスト <b>37.1%</b>
          </>
        ),
      },
      {
        name: "営業利益率",
        formula: "営業利益 ÷ 売上高",
        catchphrase: "「100円売って、何円残る？」",
        desc: "本業の儲けの厚み。高いほど、価格決定力やブランド力がある証拠。会社全体だけでなく、事業（セグメント）ごとの差を見るのが面白い。",
        bench: "目安：20%以上は非常に高い／5%未満は薄利",
        example: (
          <>
            例：アドバンテスト <b>44%</b>／フジクラ全社 <b>5.4%</b>
          </>
        ),
      },
      {
        name: "売上高成長率",
        formula: "前期比の増減率",
        catchphrase: "「会社はまだ伸びてる？」",
        desc: "売上が前年からどれだけ増えたか。成長企業か成熟企業かを見分ける入口。利益の伸びと合わせて見ると、成長の質が分かる。",
        bench: "目安：20%以上で高成長／マイナスは減収",
        example: (
          <>
            例：フジクラ <b>+35.3%</b>（2026年3月期）
          </>
        ),
      },
    ],
  },
  {
    title: "3. 財務は安全？",
    items: [
      {
        name: "自己資本比率",
        formula: "自己資本 ÷ 総資産",
        catchphrase: "「借金に頼らない体力」",
        desc: "会社の資産のうち、返さなくていいお金（自己資本）の割合。高いほど不況に強い。ただし銀行など金融業は低くて当たり前で、業種ごとの正常値が違う。",
        bench: "目安：40%以上で健全／30%未満は要注意",
        example: (
          <>
            例：綜研化学 <b>70.7%</b> は鉄壁
          </>
        ),
      },
      {
        name: "時価総額",
        formula: "株価 × 発行済株式数",
        catchphrase: "「会社まるごとの値札」",
        desc: "その会社を丸ごと買うといくらか、という規模の数字。株価の上げ下げだけでなく、会社の格や安定感を見る入口になる。",
        bench: "目安：1兆円以上は超大型",
        example: (
          <>
            例：味の素 <b>約3.9兆円</b>
          </>
        ),
      },
    ],
  },
  {
    title: "4. 株主への還元は？",
    items: [
      {
        name: "配当利回り",
        formula: "年間配当 ÷ 株価",
        catchphrase: "「持ってるだけで、年何%もらえる？」",
        desc: "今の株価で買った場合、1年でもらえる配当の割合。株価が下がると利回りは上がるので、「高い＝お得」とは限らず、業績悪化のサインのこともある。",
        bench: "目安：3.5%以上で高配当",
        example: (
          <>
            例：古河電工 <b>2.47%</b>（予想）
          </>
        ),
      },
      {
        name: "配当性向",
        formula: "配当総額 ÷ 純利益",
        catchphrase: "「稼ぎの何%を、分けてくれる？」",
        desc: "稼いだ利益のうち配当に回した割合。低すぎると還元に消極的、高すぎる（100%超）と無理をして配当を維持している可能性がある。",
        bench: "目安：30〜50%が健全",
        example: (
          <>
            例：アドバンテスト <b>26.5%</b>（2026年3月期）
          </>
        ),
      },
    ],
  },
  {
    title: "5. 位置と広がり",
    items: [
      {
        name: "52週位置",
        formula: "（現在値−安値）÷（高値−安値）",
        catchphrase: "「1年の山と谷、今どのあたり？」",
        desc: "過去1年の株価の幅の中で、今がどの位置にいるか。安値圏だから買い、高値圏だから売り、とは限らないが「出遅れ」か「過熱」かの目安になる。",
        bench: "目安：20%以下は安値圏／80%以上は高値圏",
        example: (
          <>
            例：フジクラ <b>約11%</b>／味の素 <b>約28%</b>
          </>
        ),
      },
      {
        name: "海外売上高比率",
        formula: "海外売上 ÷ 全体売上",
        catchphrase: "「世界で戦ってる度合い」",
        desc: "売上の何%が海外か。高いほど円安の恩恵を受けやすい一方、為替や地政学リスクの影響も大きくなる。",
        bench: "目安：70%以上でグローバル",
        example: (
          <>
            例：任天堂 <b>77.7%</b>
          </>
        ),
      },
    ],
  },
];

export default function GuidePage() {
  return (
    <>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 14 }}>指標の見方</h1>
      <p className="page-lead">
        各社のレポートに出てくる13の指標を、初心者向けにまとめた見返しシートです。キャッチコピーで覚えて、解説で理解する ―
        全13指標。
      </p>

      {GROUPS.map((g) => (
        <section className="section" key={g.title}>
          <h2 className="section-title">{g.title}</h2>
          <div>
            {g.items.map((it) => (
              <div className="guide-item" key={it.name}>
                <div className="guide-head">
                  <span className="guide-name">
                    <span className="guide-hl">{it.name}</span>
                    {it.sub && <span className="guide-name-sub">{it.sub}</span>}
                  </span>
                  <span className="guide-formula">{it.formula}</span>
                </div>
                <p className="guide-catch">{it.catchphrase}</p>
                <p className="guide-desc">{it.desc}</p>
                <div className="guide-meta">
                  <span className="guide-bench">{it.bench}</span>
                  <span>{it.example}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="section guide-closing">
        <p className="guide-closing-big">
          指標は単独で見ない。
          <br />
          組み合わせで「会社の姿」が見えてくる。
        </p>
        <p className="guide-closing-note">
          例はいずれも投資分析ハブ掲載の17社の実数値（2026年11月27日終値・各社直近決算ベース）です。このページは指標の学習用であり、投資助言ではありません。
        </p>
      </section>
    </>
  );
}
