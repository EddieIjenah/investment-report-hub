// 投資分析ハブの基礎データ（決算ベースの確定値）
// 出典: ~/workspace/research_notes/investment-hub-live/ の移行マニフェストと各社レポート
// 株価で動く指標（株価・時価総額・PER・PBR・利回り・52週位置）は lib/prices.ts で再計算する

export interface Segment {
  name: string;
  score: number | null;
  revenue?: string;
  profit?: string;
  margin?: string;
  yoy?: string; // 前年比（利益）
  comment: string;
}

export interface ScoreItem {
  label: string;
  score: number;
  comment?: string;
}

export interface Company {
  slug: string;
  name: string;
  shortName: string;
  ticker: string;
  score: number;
  verdict: "買い" | "様子見" | "買わない";
  oneLiner: string;
  // 再計算の入力値
  shares: number;
  sharesBasis: string;
  epsForecast: number | null; // null = 赤字等でPER算出不可
  epsForecastNote?: string; // 省略時は「会社予想EPS …で計算」（HOYAは市場コンセンサス）
  epsActual: number; // パネル表示用の実績EPS
  epsActualForPer?: number; // PER（実績）の計算に使うEPS（フジクラはTTM）
  bps: number;
  dividendForecast: number; // 利回り計算用（円）。0 = 無配
  dividendNote?: string;
  // 決算ベースの固定指標
  roe: number | null;
  roa: number | null;
  roaNote?: string;
  equityRatio: number | null;
  equityNote?: string;
  overseasRatio: number | null;
  overseasNote?: string; // 省略時は「顧客所在地ベース」（味の素は所在地ベース）
  revenueGrowth: number | null;
  opMargin: number | null;
  opMarginLabel: string; // 通常は「営業利益率」、ヤマハは「事業利益率」
  opMarginNote?: string;
  payoutRatio: number | null;
  payoutLabel: string;
  payoutNote?: string;
  psr: number | null; // 楽天のみ
  scoreBreakdown: ScoreItem[];
  segments: Segment[];
  segmentsTitle: string;
  segmentsNote?: string;
  // 株価取得に失敗したときのフォールバック（レポート基準値）
  basisPrice: number;
  basisDate: string; // YYYY-MM-DD
  fallback52?: { high: number; low: number };
  reportFile: string;
}

const SCORE_LABELS = [
  "成長性",
  "収益性",
  "財務健全性",
  "業績モメンタム",
  "株主還元",
  "バリュエーション",
  "株価の位置",
  "事業・IPの分散",
  "リスク・ガバナンス",
  "将来性・戦略",
] as const;

function breakdown(scores: number[], comments?: (string | undefined)[]): ScoreItem[] {
  return SCORE_LABELS.map((label, i) => ({
    label,
    score: scores[i],
    comment: comments?.[i],
  }));
}

export const COMPANIES: Company[] = [
  {
    slug: "advantest",
    name: "アドバンテスト",
    shortName: "アドバンテスト",
    ticker: "6857",
    score: 75,
    verdict: "買い",
    oneLiner:
      "AI半導体の検査需要を取り込み、営業利益率44%・ROE57.6%という別次元の数字を出し続けている。株価は52週高値から37%下げた位置にあり予想PERは25.9倍。集中リスクと値動きの荒さが条件になる",
    shares: 727392176,
    sharesBasis: "自己株式を除く発行済株式数ベース",
    epsForecast: 1027.08,
    epsActual: 515.15,
    bps: 1586,
    dividendForecast: 59,
    dividendNote: "直近実績ベース（今期の年間配当は未定。中間49円は決定済み）",
    roe: 57.6,
    roa: 37.1,
    equityRatio: 67.9,
    overseasRatio: 97.8,
    revenueGrowth: 44.7,
    opMargin: 44.2,
    opMarginLabel: "営業利益率",
    payoutRatio: 11.5,
    payoutLabel: "配当性向",
    payoutNote: "総還元性向は41.9%（QUICK試算）",
    psr: null,
    scoreBreakdown: breakdown([10, 10, 9, 9, 7, 6, 6, 4, 5, 9]),
    segmentsTitle: "セグメント成績（2027年3月期上期）",
    segments: [
      { name: "テストシステム", score: 10, revenue: "7,702億円", profit: "4,556億円", margin: "59.1%", yoy: "+89.4%", comment: "全売上の91%。AI関連SoCの生産数量増と複雑化が牽引し、メモリ（DRAM・不揮発性）もデータセンター投資を背景に伸長" },
      { name: "サービス他", score: 7, revenue: "750億円", profit: "209億円", margin: "27.9%", yoy: "+584.6%", comment: "設置台数の増加でサポート・消耗品が伸びる構造。前年同期は事業譲渡益25億円を含む" },
    ],
    basisPrice: 26585,
    basisDate: "2026-11-27",
    fallback52: { high: 41990, low: 18270 },
    reportFile: "advantest.md",
  },
  {
    slug: "shinetsu",
    name: "信越化学工業",
    shortName: "信越化学",
    ticker: "4063",
    score: 73,
    verdict: "様子見",
    oneLiner:
      "財務と還元はハブ全社で最高水準（自己資本比率78.7%、自社株買いは2年で最大8,000億円規模、総還元性向147%）。営業利益率24.7%の収益力も本物。ただし前期は塩ビ不振で減益、今期の会社予想はコンセンサス未満で、予想PER19.7倍は素材株としては安くない。「買い」まであと2点の73点",
    shares: 1815732718,
    sharesBasis: "自己株式を除く発行済株式数ベース（2026年9月末）",
    epsForecast: 286.0,
    epsActual: 252.69,
    epsActualForPer: 271.8, // TTM（ハブ掲載の実績PER 20.8倍の基準。2026/3期EPSベースでは22.3倍）
    bps: 2480.18,
    dividendForecast: 136,
    dividendNote: "今期予想（普通配当116円＋創立100周年記念配当20円）",
    roe: 10.4,
    roa: 12.5,
    equityRatio: 78.7,
    overseasRatio: 78.6,
    revenueGrowth: 0.5,
    opMargin: 24.7,
    opMarginLabel: "営業利益率",
    payoutRatio: 41.9,
    payoutLabel: "配当性向",
    psr: null,
    scoreBreakdown: breakdown([6, 8, 10, 7, 10, 5, 6, 7, 6, 8]),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segments: [
      { name: "電子材料", score: 9, revenue: "1兆158億円", profit: "3,445億円", margin: "33.9%", comment: "半導体シリコンウエハー、フォトレジスト、希土類磁石など。全社営業利益の半分超を稼ぐ中核で、上期は営業利益の57%を占め、前年同期比+28%と牽引した" },
      { name: "機能材料", score: 8, revenue: "4,408億円", profit: "1,010億円", margin: "22.9%", comment: "シリコーン、セルロース誘導体など。高付加価値品と値上げで上期は+31%増益" },
      { name: "加工・商事・技術サービス", score: 7, revenue: "1,360億円", profit: "273億円", margin: "20.1%", comment: "半導体容器、工事・エンジニアリングなど" },
      { name: "生活環境基盤材料", score: 6, revenue: "9,814億円", profit: "1,649億円", margin: "16.8%", comment: "塩化ビニル（米国シンテックが中核）、か性ソーダ、メタノール。前期は塩ビ市況の悪化で営業利益が-43%と大きく落ち込んだ" },
    ],
    basisPrice: 5640,
    basisDate: "2026-11-27",
    fallback52: { high: 7930, low: 4366 },
    reportFile: "shinetsu.md",
  },
  {
    slug: "hoya",
    name: "HOYA",
    shortName: "HOYA",
    ticker: "7741",
    score: 73,
    verdict: "様子見",
    oneLiner:
      "収益性はハブ最高クラス（営業利益率30.1%・ROE 25.4%）。EUVマスクブランクスという「小さな池の大きな魚」が情報・通信の利益率54%を生み、還元も総還元100%水準。足を引っ張るのは株価で、PER約29倍・PBR約8倍は割高の極み。信越化学と同じ73点だが、中身は正反対（あちらは財務と還元、こちらは収益力）",
    shares: 332541039,
    sharesBasis: "自己株式を除く発行済株式数ベース（2026年9月末）",
    epsForecast: 840.35,
    epsForecastNote: "市場コンセンサスEPS 840.35円で計算（会社は利益予想を非開示）",
    epsActual: 743.93,
    epsActualForPer: 838, // TTM（ハブ掲載の実績PER 29.0倍の基準。2026/3期EPSベースでは32.7倍）
    bps: 3041.71,
    dividendForecast: 295,
    dividendNote: "直近実績ベース（今期は中間160円のみ決定し、期末は未定）",
    roe: 25.4,
    roa: 25.9,
    roaNote: "税引前利益ベース（純利益ベースの試算では約19.8%）",
    equityRatio: 78.4,
    overseasRatio: 79.6,
    overseasNote: "販売仕向先ベース",
    revenueGrowth: 9.4,
    opMargin: 30.1,
    opMarginLabel: "営業利益率",
    opMarginNote: "会社指標「通常の営業活動からの利益」ベース",
    payoutRatio: 39.7,
    payoutLabel: "配当性向",
    psr: null,
    scoreBreakdown: breakdown([8, 10, 9, 8, 9, 3, 6, 7, 5, 8]),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segmentsNote: "利益は税引前利益ベースです。その他セグメント（売上23億円）は僅少なため掲載対象外です。",
    segments: [
      { name: "情報・通信", score: 10, revenue: "3,548億円", profit: "1,923億円", margin: "54.2%", yoy: "+12.9%", comment: "半導体マスクブランクス（EUV用を含む）、フォトマスク、HDD用ガラス基板、映像関連。上期も売上が+23.1%と加速し、EUVブランクスは堅調、HDD基板は第2四半期単独で+32%。シンガポール新棟（約420億円）とベトナムのHDD基板新工場（Phase 1約500億円）への投資が進む" },
      { name: "ライフケア", score: 8, revenue: "5,907億円", profit: "1,295億円", margin: "21.9%", yoy: "+43.3%", comment: "メガネレンズ、コンタクトレンズ、眼内レンズ、内視鏡など。メガネレンズは小児近視用レンズ「MiYOSMART」で中国が回復する一方、米国は軟調。内視鏡は事業譲渡を含む戦略的オプションの検討が始まった" },
    ],
    basisPrice: 24325,
    basisDate: "2026-11-27",
    fallback52: { high: 30400, low: 21575 },
    reportFile: "hoya.md",
  },
  {
    slug: "tokyoelectron",
    name: "東京エレクトロン",
    shortName: "東京エレクトロン",
    ticker: "8035",
    score: 72,
    verdict: "様子見",
    oneLiner:
      "今期予想は売上+51%・営業利益+87%と爆発的で、WFE市場は2027年に$210B超へ。ただし業績はサイクルそのもので、前期は営業減益、中国が売上の34%、そして株価は7月高値から半値近くまで落ちた後の不安定な位置にある",
    shares: 2269837310,
    sharesBasis: "自己株式を除く発行済株式数ベース（2026年9月末、2026年10月の1→5株式分割後）",
    epsForecast: 381.69,
    epsActual: 250.91,
    epsActualForPer: 312, // TTM（ハブ掲載の実績PER 26.4倍の基準。2026/3期EPSベースでは32.8倍）
    bps: 954.64,
    dividendForecast: 191,
    roe: 29.6,
    roa: 23.0,
    roaNote: "総資産経常利益率（純利益ベースでは約20.1%）",
    equityRatio: 71.5,
    overseasRatio: 90.2,
    overseasNote: "顧客所在地ベース（中国34.1%・韓国22.3%・台湾20.4%）",
    revenueGrowth: 0.5,
    opMargin: 25.6,
    opMarginLabel: "営業利益率",
    payoutRatio: 50.1,
    payoutLabel: "配当性向",
    psr: null,
    scoreBreakdown: breakdown([9, 9, 9, 9, 8, 4, 6, 5, 4, 9]),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segmentsNote: "FPD製造装置事業は2023年4月に半導体製造装置へ統合され、2024年3月期から単一セグメントです。",
    segments: [
      { name: "半導体製造装置", score: 8, revenue: "2兆4,435億円", profit: "6,249億円", margin: "25.6%", comment: "単一セグメント。収益の内訳は新規装置1兆8,173億円、フィールドソリューション等（保守・部品・中古）6,263億円。新規装置の製品別構成はエッチング36%、塗布現像28%（世界シェア90%以上、会社推定）、成膜20%、洗浄9%、プローバ5%。上期の用途別はロジック57%、DRAM 33%とAI関連の先端投資が中心" },
    ],
    basisPrice: 8220,
    basisDate: "2026-11-27",
    fallback52: { high: 16252, low: 6012 },
    reportFile: "tokyoelectron.md",
  },
  {
    slug: "ajinomoto",
    name: "味の素",
    shortName: "味の素",
    ticker: "2802",
    score: 70,
    verdict: "様子見",
    oneLiner:
      "食品の安定基盤の上に、半導体材料ABFという強烈な成長エンジンを持つ会社に変貌しつつある。還元は手厚く（800億円の自社株買いを完了、配当は6期連続増配見通し）、通期予想も2度の上方修正。ただし予想PER29倍・PBR5.1倍は食品会社としては異例の高さで、ABFの成長が前提の株価。11月に急落して高値から35%下げたが、それでも「買い」には届かない70点",
    shares: 951315677,
    sharesBasis: "自己株式を除く発行済株式数ベース（2026年9月末）",
    epsForecast: 141.78,
    epsActual: 138.36,
    epsActualForPer: 164.8, // TTM（ハブ掲載の実績PER 25.0倍の基準。2026/3期EPSベースでは29.7倍）
    bps: 804,
    dividendForecast: 52,
    roe: 17.7,
    roa: 10.3,
    equityRatio: 42.5,
    overseasRatio: 63.9,
    overseasNote: "所在地ベース（仕向地別の開示なし）",
    revenueGrowth: 3.5,
    opMargin: 11.4,
    opMarginLabel: "事業利益率",
    payoutRatio: 34.7,
    payoutLabel: "配当性向",
    psr: null,
    scoreBreakdown: breakdown([7, 8, 8, 8, 9, 4, 6, 7, 5, 8]),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segmentsNote: "利益はIFRSの事業利益ベースです。電子材料ABFはヘルスケア等に含まれます。",
    segments: [
      { name: "調味料・食品", score: 8, revenue: "9,369億円", profit: "1,430億円", margin: "15.3%", comment: "国内外の調味料と加工食品の安定した稼ぎ頭" },
      { name: "ヘルスケア等", score: 9, revenue: "3,415億円", profit: "662億円", margin: "19.4%", comment: "アミノサイエンスの中核。電子材料ABFが牽引役で、今期予想ではABF（売上1,330億円・事業利益765億円）が全社事業利益の約36%を占める見通し" },
      { name: "冷凍食品", score: 3, revenue: "2,903億円", profit: "85億円", margin: "2.9%", comment: "北米のリコールからの回復の遅れと低採算が課題。上期は事業利益が前年比-54%と苦戦" },
    ],
    basisPrice: 4116,
    basisDate: "2026-11-27",
    fallback52: { high: 6340, low: 3270 },
    reportFile: "ajinomoto.md",
  },
  {
    slug: "fujikura",
    name: "フジクラ",
    shortName: "フジクラ",
    ticker: "5803",
    score: 69,
    verdict: "様子見",
    oneLiner:
      "業績は歴史的な急拡大で指標上は割安だが、利益の9割超がDC向け光事業に集中し、その持続性を巡る見方が真っ二つに割れている。株価は高値から72%下落して安値圏だが、需給の重さも残る",
    shares: 1775180526,
    sharesBasis: "発行済株式数ベース",
    epsForecast: 196.86,
    epsActual: 94.93,
    epsActualForPer: 163.24, // TTM（ハブ掲載の実績PER 13.5倍の基準）
    bps: 418.63,
    dividendForecast: 80,
    roe: 32.5,
    roa: 22.2,
    equityRatio: 59.2,
    overseasRatio: 79.6,
    revenueGrowth: 20.7,
    opMargin: 16.0,
    opMarginLabel: "営業利益率",
    payoutRatio: 39.5,
    payoutLabel: "配当性向",
    psr: null,
    scoreBreakdown: breakdown(
      [9, 9, 9, 8, 7, 7, 5, 3, 4, 8],
      [
        "上期売上+55.2%・営業利益+160.6%、通期予想も売上+49.5%。歴史的な急拡大",
        "営業利益率16.0%→上期27.1%、ROE32.5%。情報通信の利益率は上期37.4%と突出",
        "自己資本比率59.2%、ネットキャッシュ、営業CF潤沢。関税引当金136億円は軽微",
        "5か月で営業利益予想を2,110億→4,290億円へ3度上方修正。ただし11月は為替要因で小幅下方修正も",
        "配当性向40%目安を明記、今期配当は38円→80円へ増額、利回り3.64%。自社株買いはなし",
        "予想PER11.2倍は割安に見えるが急増益予想が前提。PBR5.25倍は依然高い",
        "52週安値圏（位置約3%）だが、1か月で-46.5%の下落途上。信用倍率28.77倍と需給の偏りが重い",
        "営業利益の92.6%（上期）が情報通信に集中。実質的にDC向け光事業の単一エンジン",
        "2018-19年の品質検査不正の過去、関税引当金、長期契約のない単一ハイパースケーラー要因、アナリスト見解の極端な分散",
        "28中計目標を今期予想が既に超過、日米最大3,000億円の増産投資、光ファイバ不足は2028年までとの外部見通し。一方で野村は2028年3月期の減益を予想",
      ]
    ),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segments: [
      { name: "情報通信", score: 9, revenue: "6,530億円", profit: "1,527億円", margin: "23.4%", yoy: "+65.7%", comment: "全社営業利益の80.9%。DC向けSWR®/WTC®が牽引" },
      { name: "エネルギー", score: 7, revenue: "1,570億円", profit: "189億円", margin: "12.1%", yoy: "+58.6%", comment: "電力向けが堅調" },
      { name: "不動産", score: 6, revenue: "110億円", profit: "50億円", margin: "44.9%", yoy: "+2.1%", comment: "小規模だが高収益で安定" },
      { name: "エレクトロニクス", score: 4, revenue: "1,723億円", profit: "77億円", margin: "4.4%", yoy: "-66.5%", comment: "大幅減益" },
      { name: "自動車", score: 3, revenue: "1,794億円", profit: "68億円", margin: "3.8%", yoy: "+17.0%", comment: "上期は利益率1.7%まで悪化、銅価の売価転嫁が課題" },
    ],
    basisPrice: 2199.5,
    basisDate: "2026-11-27",
    fallback52: { high: 7933, low: 2014.5 },
    reportFile: "fujikura.md",
  },
  {
    slug: "sanrio",
    name: "サンリオ",
    shortName: "サンリオ",
    ticker: "8136",
    score: 69,
    verdict: "様子見",
    oneLiner:
      "ライセンス好調で過去最高益、ROE41.6%と収益性は突出する。ただしQ2はコンセンサス未達で通期予想は据え置き、ガバナンス面の傷も残る",
    shares: 1231300000,
    sharesBasis: "発行済株式数ベース（株式分割調整後）",
    epsForecast: 52.62,
    epsActual: 45.33,
    bps: 128,
    dividendForecast: 16,
    roe: 41.6,
    roa: 36.3,
    equityRatio: 66.4,
    overseasRatio: 41.5,
    revenueGrowth: 33.9,
    opMargin: 40.1,
    opMarginLabel: "営業利益率",
    payoutRatio: 30.4,
    payoutLabel: "配当性向",
    psr: null,
    scoreBreakdown: breakdown([9, 10, 8, 5, 7, 7, 6, 5, 4, 8]),
    segmentsTitle: "事業別成績（2026年3月期）",
    segmentsNote: "サンリオは事業別の利益を開示していないため、売上のみ表示しています。",
    segments: [
      { name: "ライセンス", score: 9, revenue: "964億円", comment: "ロイヤリティ売上で全体の約半分を占める収益の柱。国内外で採用が拡大" },
      { name: "物販", score: 7, revenue: "976億円", comment: "店舗網を拡大し、大型店・新店が寄与" },
      { name: "テーマパーク", score: 5, revenue: "177億円", comment: "ピューロランドは来場好調。ハーモニーランドは地震・天候の影響を受けた" },
    ],
    basisPrice: 1037,
    basisDate: "2026-11-26",
    reportFile: "sanrio.md",
  },
  {
    slug: "noritake",
    name: "ノリタケ",
    shortName: "ノリタケ",
    ticker: "5331",
    score: 69,
    verdict: "様子見",
    oneLiner:
      "食器の老舗という顔の裏で、実態はMLCC用セラミック材料が利益の約7割を稼ぐ素材メーカー。自己資本比率72.5%・PBR0.88倍・予想PER8.6倍・利回り4.26%と、財務と株価は申し分ない。ただし純利益には証券売却益が含まれ、アクティビストとの緊張も続く。「買い」一歩手前の69点",
    shares: 53086451,
    sharesBasis: "市場データ提供元の時価総額から逆算した実質発行済ベース（四半期報告書ベースでは自己株式を除く55,032,370株）",
    epsForecast: 327.08,
    epsActual: 254.64,
    epsActualForPer: 299, // TTM（ハブ掲載の実績PER 9.4倍の基準。2026/3期EPSベースでは11.1倍）
    bps: 3203,
    dividendForecast: 120,
    dividendNote: "今期予想（2026年4月の1→2株式分割調整後）",
    roe: 9.0,
    roa: 7.1,
    equityRatio: 72.5,
    overseasRatio: 45.3,
    revenueGrowth: 3.4,
    opMargin: 7.8,
    opMarginLabel: "営業利益率",
    payoutRatio: 35.6,
    payoutLabel: "配当性向",
    payoutNote: "会社定義（配当総額÷純利益）",
    psr: null,
    scoreBreakdown: breakdown([6, 5, 9, 8, 8, 8, 7, 6, 5, 7]),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segmentsNote: "利益はセグメント利益ベースです。2027年3月期からは食器をセラミック・マテリアルに編入した3区分に変更されています。",
    segments: [
      { name: "セラミック・マテリアル", score: 9, revenue: "500億円", profit: "83億円", margin: "16.6%", comment: "MLCC用材料、電子ペースト、厚膜回路基板など。会社の利益の中心で、セグメント利益の約7割を稼ぐ" },
      { name: "エンジニアリング", score: 5, revenue: "298億円", profit: "18億円", margin: "6.1%", comment: "加熱炉・混合機・ろ過装置などのプラント系" },
      { name: "工業機材", score: 4, revenue: "564億円", profit: "16億円", margin: "2.8%", comment: "研削砥石・研磨布紙。売上は最大だが薄利" },
      { name: "食器", score: 2, revenue: "67億円", profit: "-6億円", comment: "洋食器の老舗ブランドだが赤字が続く。伊万里工場は2027年4月末に閉鎖しスリランカへ生産移管する方針" },
    ],
    basisPrice: 2819,
    basisDate: "2026-11-27",
    fallback52: { high: 4635, low: 2658 },
    reportFile: "noritake.md",
  },
  {
    slug: "bandai",
    name: "バンダイナムコホールディングス",
    shortName: "バンダイナムコ",
    ticker: "7832",
    score: 68,
    verdict: "様子見",
    oneLiner:
      "トイホビー主導で過去最高業績が続く一方、株価は大きく上昇してバリュエーションは高め。中計の課題は海外売上高比率の拡大",
    shares: 641500000,
    sharesBasis: "発行済株式数ベース",
    epsForecast: 252.54,
    epsActual: 217.49,
    bps: 1458,
    dividendForecast: 73,
    dividendNote: "前期実績ベース（今期の年間配当は未定）",
    roe: 17.0,
    roa: 17.6,
    equityRatio: 72.3,
    overseasRatio: 42,
    revenueGrowth: 8.6,
    opMargin: 14.1,
    opMarginLabel: "営業利益率",
    payoutRatio: 51.0,
    payoutLabel: "配当性向・総還元性向",
    payoutNote: "総還元性向（配当性向は33.6%）",
    psr: null,
    scoreBreakdown: breakdown([7, 7, 9, 9, 8, 4, 4, 6, 7, 7]),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segments: [
      { name: "トイホビー", score: 9, revenue: "6,740億円", profit: "1,269億円", margin: "18.8%", yoy: "+24.2%", comment: "ガンプラ・カード・一番くじ等が牽引し過去最高を更新" },
      { name: "デジタル", score: 5, revenue: "4,766億円", profit: "567億円", margin: "11.9%", yoy: "-17.3%", comment: "大型新作の反動と新作初期費用で減益" },
      { name: "映像音楽", score: 4, revenue: "955億円", profit: "122億円", margin: "12.8%", yoy: "+3.4%", comment: "『機動戦士Gundam GQuuuuuuX』等が貢献" },
      { name: "アミューズメント", score: 5, revenue: "1,527億円", profit: "101億円", margin: "6.6%", yoy: "+19.8%", comment: "施設運営が好調。国内既存店売上は前年比+10%前後" },
    ],
    basisPrice: 7405,
    basisDate: "2026-11-26",
    reportFile: "bandai.md",
  },
  {
    slug: "nintendo",
    name: "任天堂",
    shortName: "任天堂",
    ticker: "7974",
    score: 64,
    verdict: "様子見",
    oneLiner:
      "Switch 2が牽引して過去最高売上。財務は盤石だが会社予想はコンセンサスを大きく下回り、部材コストと値上げ後の需要が焦点",
    shares: 1166700000,
    sharesBasis: "自己株式を除く発行済株式数ベース",
    epsForecast: 268.9,
    epsActual: 364.51,
    bps: 2587,
    dividendForecast: 162,
    roe: 14.9,
    roa: 15.1,
    equityRatio: 77.6,
    overseasRatio: 76.9,
    revenueGrowth: 98.6,
    opMargin: 15.6,
    opMarginLabel: "営業利益率",
    payoutRatio: 60.1,
    payoutLabel: "配当性向",
    psr: null,
    scoreBreakdown: breakdown([6, 7, 10, 6, 7, 6, 6, 4, 5, 7]),
    segmentsTitle: "製品カテゴリー別（2026年3月期）",
    segmentsNote: "任天堂は単一セグメントのため、製品カテゴリー別の参考表示です。",
    segments: [
      { name: "ハードウェア（Switch 2）", score: 6, revenue: "1,986万台", comment: "2025年6月発売。初年度の販売台数は期初予想を超過" },
      { name: "ソフトウェア", score: 7, revenue: "4,871万本", comment: "Switch 2ソフトの販売本数。デジタル売上高は4,076億円" },
      { name: "IP関連等", score: 8, revenue: "735億円", yoy: "-9.7%", comment: "映画関連収入は減少も、IPに触れる人口の拡大が狙い" },
    ],
    basisPrice: 9082,
    basisDate: "2026-11-26",
    reportFile: "nintendo.md",
  },
  {
    slug: "furukawa",
    name: "古河電工",
    shortName: "古河電工",
    ticker: "5801",
    score: 63,
    verdict: "様子見",
    oneLiner:
      "フジクラと同じDC向け光の追い風を受け、通期予想は3回の上方修正。ただし本体は自動車・メタルの低利益率コングロマリットで、増益の8割超がDC関連2部門頼み。株価はピークから約7割下落し予想PER10.9倍と割安に見えるが、下期偏重の予想と一過性利益の混入が様子見の理由",
    shares: 703687853,
    sharesBasis: "自己株式を除く発行済株式数ベース（2026年7月1日の1→10株式分割後）",
    epsForecast: 167.71,
    epsActual: 103.02,
    epsActualForPer: 168.3, // TTM（ハブ掲載の実績PER 10.8倍の基準。一過性利益を含む）
    bps: 646.4,
    dividendForecast: 22,
    roe: 19.1,
    roa: 7.4,
    equityRatio: 39.1,
    overseasRatio: 50.6,
    revenueGrowth: 8.8,
    opMargin: 4.9,
    opMarginLabel: "営業利益率",
    payoutRatio: 20.4,
    payoutLabel: "配当性向",
    psr: null,
    scoreBreakdown: breakdown([7, 6, 6, 8, 5, 7, 6, 6, 4, 8]),
    segmentsTitle: "セグメント成績（2027年3月期上期）",
    segmentsNote: "2027年3月期から新6区分で開示しています。",
    segments: [
      { name: "光ソリューション", score: 9, revenue: "1,309億円", profit: "236億円", margin: "18.0%", comment: "光ファイバ・ケーブルをグローバル統合した「Lightera」が中核。DC向けローラブルリボンケーブルやMTフェルールが牽引し、利益率は0.8%→18.0%へ急改善。売上は前年同期比+43.9%" },
      { name: "情報コンポーネント", score: 7, revenue: "1,189億円", profit: "152億円", margin: "12.8%", comment: "DFBレーザチップ等の光デバイス、ファイバ増幅器用光部品、高周波基板用銅箔、水冷モジュール（今期上期に量産開始）。売上は前年同期比+23.2%" },
      { name: "自動車電装システム", score: 6, revenue: "1,889億円", profit: "129億円", margin: "6.8%", comment: "ワイヤハーネスが中心。米国の通商政策と自動車生産の影響を受けやすい。売上は前年同期比+13.1%" },
      { name: "エネルギーインフラ", score: 5, revenue: "699億円", profit: "49億円", margin: "7.1%", comment: "売上は前年同期比+4.0%と堅調だが伸びは小幅" },
      { name: "メタルソリューション", score: 3, revenue: "2,375億円", profit: "31億円", margin: "1.3%", comment: "売上は前年同期比+48.1%だが銅価上昇の影響大。銅価格の変動に利益が振られやすい" },
      { name: "サービス・開発等", score: 2, revenue: "232億円", profit: "-19億円", comment: "売上は前年同期比-60.2%で赤字" },
    ],
    basisPrice: 1822,
    basisDate: "2026-11-27",
    fallback52: { high: 5824, low: 884 },
    reportFile: "furukawa.md",
  },
  {
    slug: "yamaha",
    name: "ヤマハ",
    shortName: "ヤマハ",
    ticker: "7951",
    score: 58,
    verdict: "様子見",
    oneLiner:
      "財務は盤石で還元も厚く、上期は回復して上方修正も出た。ただROE5.1%は資本コスト以下で、中国ピアノの構造的な縮小と株価の高値圏が重い",
    shares: 439896956,
    sharesBasis: "自己株式を除く発行済株式数ベース",
    epsForecast: 70.47,
    epsActual: 52.7,
    bps: 1087.41,
    dividendForecast: 26,
    roe: 5.1,
    roa: 3.8,
    equityRatio: 77.5,
    overseasRatio: 76.0,
    revenueGrowth: 0.7,
    opMargin: 6.9,
    opMarginLabel: "事業利益率",
    payoutRatio: 112,
    payoutLabel: "配当性向・総還元性向",
    payoutNote: "総還元性向（配当性向は49.3%）",
    psr: null,
    scoreBreakdown: breakdown([5, 4, 9, 7, 8, 6, 3, 6, 5, 5]),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segments: [
      { name: "楽器", score: 7, revenue: "3,049億円", profit: "212億円", margin: "7.0%", yoy: "-3.9%", comment: "上期は売上+13.6%・利益+99.8%と回復" },
      { name: "音響機器", score: 6, revenue: "1,424億円", profit: "108億円", margin: "7.6%", yoy: "-25.0%", comment: "上期は増収増益に転じた" },
      { name: "その他", score: 3, revenue: "180億円", profit: "-1億円", margin: "-0.6%", comment: "小規模で収益への貢献は限定的" },
    ],
    basisPrice: 1404.5,
    basisDate: "2026-11-26",
    fallback52: { high: 1432, low: 1018.5 },
    reportFile: "yamaha.md",
  },
  {
    slug: "soken",
    name: "綜研化学",
    shortName: "綜研化学",
    ticker: "4972",
    score: 56,
    verdict: "様子見",
    oneLiner:
      "アクリル系粘着剤のニッチトップ。収益性と財務は堅く、11月に通期上方修正と配当の大幅増（75円→135円）を発表した。ただし株価は年初来+124%で上場来高値にあり割高感が強く、中国・液晶向けへの依存と、アクティビストによる取締役解任請求・買収防衛策を巡る対立が重い。様子見の中でも下限に近い56点",
    shares: 16602138,
    sharesBasis: "自己株式を除く発行済株式数ベース（2026年9月末）",
    epsForecast: 271.13,
    epsActual: 243.93,
    epsActualForPer: 294.6, // TTM（ハブ掲載の実績PER 20.1倍の基準）
    bps: 2665,
    dividendForecast: 135,
    dividendNote: "今期予想（期末一括）",
    roe: 10.2,
    roa: 11.1,
    equityRatio: 70.7,
    overseasRatio: 62.8,
    revenueGrowth: 0.7,
    opMargin: 12.9,
    opMarginLabel: "営業利益率",
    payoutRatio: 30.7,
    payoutLabel: "配当性向",
    payoutNote: "今期予想ベースでは約49.8%",
    psr: null,
    scoreBreakdown: breakdown([6, 7, 9, 8, 7, 4, 2, 4, 3, 6]),
    segmentsTitle: "セグメント成績（2026年3月期）",
    segments: [
      { name: "ケミカルズ", score: 7, revenue: "438億円", profit: "60億円", margin: "13.6%", comment: "全社営業利益のほぼすべてを稼ぐ本体。粘着剤（売上313億円、売上の約65%）が中核で、中間期は利益率14.9%まで改善。売上は前年比-2.4%" },
      { name: "装置システム", score: 5, revenue: "41億円", profit: "2億円", margin: "4.3%", comment: "前期は赤字で、中間期は利益率10.7%まで回復。規模は小さい。売上は前年比+52.3%" },
    ],
    basisPrice: 5920,
    basisDate: "2026-11-27",
    fallback52: { high: 5940, low: 2400 },
    reportFile: "soken.md",
  },
  {
    slug: "rakuten",
    name: "楽天グループ",
    shortName: "楽天",
    ticker: "4755",
    score: 53,
    verdict: "買わない",
    oneLiner:
      "営業利益の改善は本物だが、7期連続の最終赤字・無配・投機的格付けに、証券の情報漏えいが重なった。モバイル黒字化の時期が見えるまで手を出しにくい",
    shares: 2186075300,
    sharesBasis: "発行済株式数ベース",
    epsForecast: null,
    epsActual: -82.24,
    bps: 348.42,
    dividendForecast: 0,
    roe: -18.5,
    roa: null,
    equityRatio: 4.7,
    equityNote: "金融含みで単純比較不可",
    overseasRatio: null,
    revenueGrowth: 9.5,
    opMargin: 0.6,
    opMarginLabel: "営業利益率",
    payoutRatio: null,
    payoutLabel: "配当性向",
    psr: 0.47,
    scoreBreakdown: breakdown([7, 5, 4, 6, 2, 7, 5, 7, 3, 7]),
    segmentsTitle: "セグメント成績（2025年12月期）",
    segmentsNote: "セグメント利益はNon-GAAP営業利益です。",
    segments: [
      { name: "インターネットサービス", score: 6, revenue: "1兆3,697億円", profit: "889億円", margin: "6.5%", yoy: "+4.5%", comment: "国内ECの取扱高は6兆3,452億円に拡大" },
      { name: "フィンテック", score: 9, revenue: "9,759億円", profit: "1,999億円", margin: "20.5%", yoy: "+30.3%", comment: "カード・銀行・証券が揃って成長するグループの稼ぎ頭" },
      { name: "モバイル", score: 4, revenue: "4,828億円", profit: "-1,618億円", margin: "-33.5%", comment: "回線数は1,105万まで拡大し、損失は縮小傾向" },
    ],
    basisPrice: 531.1,
    basisDate: "2026-11-26",
    fallback52: { high: 1058.5, low: 525.9 },
    reportFile: "rakuten.md",
  },
];

export function getCompany(slug: string): Company | undefined {
  return COMPANIES.find((c) => c.slug === slug);
}
