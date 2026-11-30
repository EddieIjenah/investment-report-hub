// 判定ラベル（特筆すべき時だけ表示）と指標解説文
// ルールは Muse ハブ（2026-11-29の編集）と同一

export type BadgeKind =
  | "per"
  | "pbr"
  | "yield"
  | "roe"
  | "roa"
  | "equity"
  | "opMargin"
  | "growth"
  | "overseas"
  | "marketCap"
  | "pos52"
  | "payout";

export function badgeFor(kind: BadgeKind, v: number | null | undefined): string | null {
  if (v == null || Number.isNaN(v)) return null;
  switch (kind) {
    case "per":
      return v < 10 ? "割安" : v > 35 ? "割高" : null;
    case "pbr":
      return v < 1 ? "割安" : v > 4 ? "割高" : null;
    case "yield":
      return v >= 3.5 ? "高配当" : v === 0 ? "無配" : null;
    case "roe":
      return v >= 15 ? "非常に高い" : v < 8 ? "低め" : null;
    case "roa":
      return v >= 10 ? "非常に高い" : v < 3 ? "低め" : null;
    case "equity":
      return v < 30 ? "低め" : null;
    case "opMargin":
      return v >= 20 ? "非常に高い" : v < 5 ? "低め" : null;
    case "growth":
      return v >= 20 ? "高成長" : v < 0 ? "減収" : null;
    case "overseas":
      return v >= 70 ? "グローバル" : null;
    case "marketCap":
      return v >= 1_000_000_000_000 ? "超大型" : null;
    case "pos52":
      return v <= 20 ? "安値圏" : v >= 80 ? "高値圏" : null;
    case "payout":
      return v > 50 ? "還元に積極的" : null;
  }
}

// 指標の解説（モーダル表示用）。文言は Muse ハブの解説をそのまま収録
export const EXPLANATIONS: Record<string, { title: string; text: string }> = {
  price: {
    title: "現在の株価",
    text: "その会社の株1株の値段です。このページの株価は直近の取引日の終値で、定期的に自動更新されます。",
  },
  marketCap: {
    title: "時価総額",
    text: "会社全体の値段です。株価×発行済株式数で計算します。会社の規模感を掴むための数字です。",
  },
  per: {
    title: "PER（株価収益率）",
    text: "株価が「1株あたり利益の何年分」にあたるかを示します。低いほど利益に対して株価が割安とされますが、成長が期待される会社は高くなりがちです。赤字の会社では計算できません。",
  },
  pbr: {
    title: "PBR（株価純資産倍率）",
    text: "株価が「1株あたり純資産の何倍か」を示します。1倍は会社を解散した時の価値と株価が同じ水準で、1倍未満はそれを下回っている状態です。",
  },
  roe: {
    title: "ROE（自己資本利益率）",
    text: "株主が出したお金を使って、どれだけ効率よく利益を生んだかを示します。8〜10%が標準的な目安とされます。",
  },
  roa: {
    title: "ROA（総資産利益率）",
    text: "会社が持つすべての資産を使って、どれだけ利益を生んだかを示します。資産の使い方の効率を見る指標です。",
  },
  equity: {
    title: "自己資本比率",
    text: "会社の資産のうち、返済不要の自分のお金がどれだけあるかを示します。高いほど借金に頼らず財務が安定しています。金融業は業態上低くなります。",
  },
  yield: {
    title: "配当利回り",
    text: "株価に対して、年間でもらえる配当金が何%にあたるかを示します。高いほど配当狙いには向きますが、株価が大きく下がった結果として高く見えている場合もあります。",
  },
  overseas: {
    title: "海外売上高比率",
    text: "売上全体のうち海外での売上が占める割合です。原則として仕向地別（顧客所在地ベース）で統一していますが、開示がない企業は所在地別などで代用しており、各社の指標パネルに定義を明記しています。高いほど為替や海外景気の影響を受けやすくなります。",
  },
  growth: {
    title: "売上高成長率",
    text: "前期と比べて売上がどれだけ伸びたかを示します。",
  },
  opMargin: {
    title: "営業利益率",
    text: "売上に対して本業の利益（営業利益）が何%あるかを示します。本業の稼ぐ力を見る指標です。",
  },
  eps: {
    title: "EPS（1株あたり利益）",
    text: "会社の最終利益を発行済株式数で割った、株1株あたりの利益です。",
  },
  payout: {
    title: "配当性向",
    text: "利益のうち配当金に回している割合です。総還元性向は、これに自社株買いを加えた割合です。",
  },
  pos52: {
    title: "52週レンジの現在位置",
    text: "過去1年間の株価の高値と安値の間で、今の株価がどのあたりにあるかを示します。0%が安値、100%が高値です。",
  },
  psr: {
    title: "PSR（株価売上高倍率）",
    text: "時価総額が年間売上の何倍かを示します。利益が赤字の会社でも計算できる割安度の目安で、低いほど売上の割に株価が安いことになります。",
  },
};
