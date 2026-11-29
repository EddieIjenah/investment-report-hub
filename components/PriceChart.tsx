import type { WeeklyPoint } from "@/lib/prices";
import { fmtPrice } from "@/lib/indicators";

// 週次終値のシンプルなSVGラインチャート（サーバー描画）
export default function PriceChart({ weekly, name }: { weekly: WeeklyPoint[]; name: string }) {
  if (weekly.length < 2) return null;

  const W = 640;
  const H = 200;
  const PAD_X = 8;
  const PAD_TOP = 14;
  const PAD_BOTTOM = 22;

  const closes = weekly.map((p) => p.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const span = max - min || 1;

  const x = (i: number) => PAD_X + (i / (weekly.length - 1)) * (W - PAD_X * 2);
  const y = (v: number) =>
    PAD_TOP + (1 - (v - min) / span) * (H - PAD_TOP - PAD_BOTTOM);

  const line = weekly.map((p, i) => `${x(i).toFixed(1)},${y(p.close).toFixed(1)}`).join(" ");
  const area = `${PAD_X},${H - PAD_BOTTOM} ${line} ${W - PAD_X},${H - PAD_BOTTOM}`;
  const last = weekly[weekly.length - 1];
  const first = weekly[0];

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${name}の株価チャート（週次終値、過去1年）`}>
        <polygon points={area} className="chart-area" />
        <polyline points={line} className="chart-line" />
        <circle cx={x(weekly.length - 1)} cy={y(last.close)} r="3.5" className="chart-dot" />
        <text x={PAD_X} y={12} className="chart-label">
          高値 {fmtPrice(max)}円
        </text>
        <text x={PAD_X} y={H - 6} className="chart-label">
          安値 {fmtPrice(min)}円
        </text>
        <text x={W - PAD_X} y={H - 6} textAnchor="end" className="chart-label">
          {first.date} 〜 {last.date}
        </text>
      </svg>
      <figcaption className="chart-caption">週次終値（過去1年、Yahoo!ファイナンス）</figcaption>
    </figure>
  );
}
