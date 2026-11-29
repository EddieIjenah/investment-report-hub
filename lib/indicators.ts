// 指標パネルのタイルを組み立てる（株価連動分は取得した終値から再計算）

import type { Company } from "./companies";
import type { PriceData } from "./prices";
import { badgeFor } from "./labels";

export interface Tile {
  key: string;
  label: string;
  value: string;
  note?: string;
  badge?: string | null;
  explanationKey: string;
  barPct?: number; // 52週位置のバー表示用（0-100）
}

export function fmtPrice(v: number): string {
  return v.toLocaleString("ja-JP", { maximumFractionDigits: 1 });
}

export function fmtMarketCap(yen: number): string {
  if (yen >= 1e12) return `約${(yen / 1e12).toFixed(2)}兆円`;
  return `約${Math.round(yen / 1e8).toLocaleString("ja-JP")}億円`;
}

function fmtPct(v: number, digits = 1): string {
  return `${v.toFixed(digits)}%`;
}

function fmtSignedPct(v: number): string {
  return `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`;
}

export function buildTiles(company: Company, pd: PriceData): Tile[] {
  const price = pd.price;
  const tiles: Tile[] = [];

  tiles.push({
    key: "price",
    label: "現在の株価",
    value: `${fmtPrice(price)}円`,
    note: pd.live ? `${pd.date} 終値` : `${pd.date} 終値（基準値）`,
    explanationKey: "price",
  });

  const marketCap = price * company.shares;
  tiles.push({
    key: "marketCap",
    label: "時価総額",
    value: fmtMarketCap(marketCap),
    note: company.sharesBasis,
    badge: badgeFor("marketCap", marketCap),
    explanationKey: "marketCap",
  });

  // PER（予想）
  if (company.epsForecast != null) {
    const perF = price / company.epsForecast;
    tiles.push({
      key: "perForecast",
      label: "PER（予想）",
      value: `${perF.toFixed(1)}倍`,
      note: company.epsForecastNote ?? `会社予想EPS ${company.epsForecast.toFixed(2)}円で計算`,
      badge: badgeFor("per", perF),
      explanationKey: "per",
    });
  } else {
    tiles.push({
      key: "perForecast",
      label: "PER（予想）",
      value: "―",
      note: "赤字のため算出できません",
      explanationKey: "per",
    });
  }

  // PER（実績）
  const epsForPer = company.epsActualForPer ?? company.epsActual;
  if (epsForPer > 0) {
    const perA = price / epsForPer;
    tiles.push({
      key: "perActual",
      label: "PER（実績）",
      value: `${perA.toFixed(1)}倍`,
      note: company.epsActualForPer
        ? `TTM EPS ${company.epsActualForPer.toFixed(2)}円で計算`
        : `実績EPS ${company.epsActual.toFixed(2)}円で計算`,
      badge: badgeFor("per", perA),
      explanationKey: "per",
    });
  } else {
    tiles.push({
      key: "perActual",
      label: "PER（実績）",
      value: "―",
      note: "赤字のため算出できません",
      explanationKey: "per",
    });
  }

  // PSR（楽天のみ）
  if (company.psr != null) {
    tiles.push({
      key: "psr",
      label: "PSR",
      value: `${company.psr.toFixed(2)}倍`,
      note: "FY2025売上高ベース（確定値）",
      explanationKey: "psr",
    });
  }

  const pbr = price / company.bps;
  tiles.push({
    key: "pbr",
    label: "PBR",
    value: `${pbr.toFixed(2)}倍`,
    note: `BPS ${company.bps.toLocaleString("ja-JP")}円で計算`,
    badge: badgeFor("pbr", pbr),
    explanationKey: "pbr",
  });

  tiles.push({
    key: "roe",
    label: "ROE",
    value: company.roe == null ? "確認できず" : fmtPct(company.roe),
    badge: badgeFor("roe", company.roe),
    explanationKey: "roe",
  });

  tiles.push({
    key: "roa",
    label: "ROA",
    value: company.roa == null ? "確認できず" : fmtPct(company.roa),
    note: company.roaNote,
    badge: badgeFor("roa", company.roa),
    explanationKey: "roa",
  });

  tiles.push({
    key: "equity",
    label: "自己資本比率",
    value: company.equityRatio == null ? "確認できず" : fmtPct(company.equityRatio),
    note: company.equityNote,
    badge: company.equityNote ? null : badgeFor("equity", company.equityRatio),
    explanationKey: "equity",
  });

  const yieldPct = (company.dividendForecast / price) * 100;
  tiles.push({
    key: "yield",
    label: "配当利回り",
    value: fmtPct(yieldPct, 2),
    note: company.dividendNote ?? `年間配当予想 ${company.dividendForecast}円で計算`,
    badge: badgeFor("yield", yieldPct),
    explanationKey: "yield",
  });

  tiles.push({
    key: "overseas",
    label: "海外売上高比率",
    value: company.overseasRatio == null ? "確認できず" : fmtPct(company.overseasRatio),
    note: company.overseasRatio == null ? undefined : company.overseasNote ?? "顧客所在地ベース",
    badge: badgeFor("overseas", company.overseasRatio),
    explanationKey: "overseas",
  });

  tiles.push({
    key: "growth",
    label: "売上高成長率",
    value: company.revenueGrowth == null ? "確認できず" : fmtSignedPct(company.revenueGrowth),
    badge: badgeFor("growth", company.revenueGrowth),
    explanationKey: "growth",
  });

  tiles.push({
    key: "opMargin",
    label: company.opMarginLabel,
    value: company.opMargin == null ? "確認できず" : fmtPct(company.opMargin),
    note: company.opMarginNote,
    badge: badgeFor("opMargin", company.opMargin),
    explanationKey: "opMargin",
  });

  tiles.push({
    key: "eps",
    label: "EPS（実績）",
    value: `${company.epsActual.toLocaleString("ja-JP", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}円`,
    explanationKey: "eps",
  });

  tiles.push({
    key: "payout",
    label: company.payoutLabel,
    value:
      company.payoutRatio == null
        ? "―"
        : company.payoutRatio >= 100
          ? `約${company.payoutRatio}%`
          : fmtPct(company.payoutRatio),
    note: company.payoutNote,
    badge: badgeFor("payout", company.payoutRatio),
    explanationKey: "payout",
  });

  // 52週レンジの現在位置
  if (pd.high52 != null && pd.low52 != null && pd.high52 > pd.low52) {
    const pos = ((price - pd.low52) / (pd.high52 - pd.low52)) * 100;
    tiles.push({
      key: "pos52",
      label: "52週レンジの現在位置",
      value: `約${Math.round(pos)}%`,
      note: `高値 ${fmtPrice(pd.high52)}円 / 安値 ${fmtPrice(pd.low52)}円`,
      badge: badgeFor("pos52", pos),
      explanationKey: "pos52",
      barPct: Math.min(100, Math.max(0, pos)),
    });
  }

  return tiles;
}
