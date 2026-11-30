// Yahoo!ファイナンスのチャートAPIから週次株価を取得する（サーバー側のみ）
// 取得結果は Next.js の fetch キャッシュで1時間保持する（revalidate: 3600）
// キャッシュにはタグ "stock-prices" を付け、プル・トゥ・リフレッシュ時は
// /api/refresh から revalidateTag で即時無効化して最新株価を取り直す
// 取得に失敗した場合は、レポート基準値（フォールバック）を返す。株価を推測で作ることはしない

export const STOCK_PRICES_TAG = "stock-prices";

import type { Company } from "./companies";

export interface WeeklyPoint {
  date: string; // YYYY-MM-DD (JST)
  close: number;
}

export interface PriceData {
  live: boolean; // true = APIから取得できた / false = 基準値フォールバック
  price: number; // 最新終値
  date: string; // その終値の日付 YYYY-MM-DD (JST)
  weekly: WeeklyPoint[]; // 過去1年の週次終値
  high52: number | null; // 52週高値（週足の高値から算出）
  low52: number | null; // 52週安値（週足の安値から算出）
}

const HOSTS = [
  "query2.finance.yahoo.co.jp",
  "query1.finance.yahoo.co.jp",
  "query2.finance.yahoo.com",
  "query1.finance.yahoo.com",
];

function jstDate(epochSec: number): string {
  // epoch秒 → Asia/Tokyo の日付
  return new Date((epochSec + 9 * 3600) * 1000).toISOString().slice(0, 10);
}

interface ChartResult {
  timestamp?: number[];
  meta?: { regularMarketTime?: number };
  indicators?: {
    quote?: Array<{
      close?: (number | null)[];
      high?: (number | null)[];
      low?: (number | null)[];
    }>;
  };
}

async function fetchChart(ticker: string): Promise<ChartResult | null> {
  for (const host of HOSTS) {
    try {
      const url = `https://${host}/v8/finance/chart/${ticker}.T?range=1y&interval=1wk`;
      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
        },
        next: { revalidate: 3600, tags: [STOCK_PRICES_TAG] },
      });
      if (!res.ok) continue;
      const json = await res.json();
      const result = json?.chart?.result?.[0] as ChartResult | undefined;
      if (result?.timestamp?.length) return result;
    } catch {
      continue;
    }
  }
  return null;
}

export async function getPriceData(company: Company): Promise<PriceData> {
  const result = await fetchChart(company.ticker);
  if (result) {
    const ts = result.timestamp ?? [];
    const quote = result.indicators?.quote?.[0] ?? {};
    const closes = quote.close ?? [];
    const highs = quote.high ?? [];
    const lows = quote.low ?? [];

    const weekly: WeeklyPoint[] = [];
    ts.forEach((t, i) => {
      const c = closes[i];
      if (c != null) weekly.push({ date: jstDate(t), close: c });
    });

    if (weekly.length > 0) {
      const lastClose = weekly[weekly.length - 1].close;
      const rmt = result.meta?.regularMarketTime;
      const lastDate = typeof rmt === "number" ? jstDate(rmt) : weekly[weekly.length - 1].date;
      weekly[weekly.length - 1] = { date: lastDate, close: lastClose };
      const hv = highs.filter((x): x is number => x != null);
      const lv = lows.filter((x): x is number => x != null);
      return {
        live: true,
        price: lastClose,
        date: lastDate,
        weekly,
        high52: hv.length ? Math.max(...hv) : null,
        low52: lv.length ? Math.min(...lv) : null,
      };
    }
  }

  // フォールバック: レポート基準値を日付付きで表示する
  return {
    live: false,
    price: company.basisPrice,
    date: company.basisDate,
    weekly: [],
    high52: company.fallback52?.high ?? null,
    low52: company.fallback52?.low ?? null,
  };
}
