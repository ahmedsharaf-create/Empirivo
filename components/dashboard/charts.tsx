"use client";

import { useState } from "react";
import type { HistoryPoint } from "@/lib/game/types";
import { useI18n } from "@/lib/game/hooks";

/** Series colors (validated for colour-vision deficiency against the paper surface). */
export const SERIES = { revenue: "#2a7fb0", profit: "#c98a1e" } as const;

const W = 320;
const H = 150;
const PAD = { l: 8, r: 8, t: 14, b: 18 };

function niceRange(values: number[]): [number, number] {
  let min = Math.min(0, ...values);
  let max = Math.max(1, ...values);
  const span = max - min || 1;
  max += span * 0.1;
  if (min < 0) min -= span * 0.1;
  return [min, max];
}

/** Revenue & profit per minute over time, with crosshair tooltip. One shared axis (both in coins/min). */
export function HistoryChart({ points }: { points: HistoryPoint[] }) {
  const { t, coins } = useI18n();
  const [hover, setHover] = useState<number | null>(null);

  if (points.length < 2) {
    return <p className="rounded-2xl bg-navy/5 p-4 text-center text-sm font-semibold text-navy-soft">{t("rep.noData")}</p>;
  }

  const [min, max] = niceRange(points.flatMap((p) => [p.revenue, p.profit]));
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (i / (points.length - 1)) * iw;
  const y = (v: number) => PAD.t + (1 - (v - min) / (max - min)) * ih;
  const line = (k: "revenue" | "profit") => points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p[k]).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const h = hover !== null ? points[hover] : null;

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4 text-xs font-bold text-navy">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: SERIES.revenue }} /> {t("rep.legendRevenue")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: SERIES.profit }} /> {t("rep.legendProfit")}
        </span>
      </div>
      <div className="relative" dir="ltr">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full touch-none"
          role="img"
          aria-label={t("rep.chartAria")}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const rel = ((e.clientX - r.left) / r.width) * W;
            const i = Math.round(((rel - PAD.l) / iw) * (points.length - 1));
            setHover(Math.max(0, Math.min(points.length - 1, i)));
          }}
          onPointerLeave={() => setHover(null)}
        >
          {/* Recessive grid + zero baseline */}
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={PAD.l} x2={W - PAD.r} y1={PAD.t + f * ih} y2={PAD.t + f * ih} stroke="#152b35" strokeOpacity={0.06} />
          ))}
          <line x1={PAD.l} x2={W - PAD.r} y1={y(0)} y2={y(0)} stroke="#152b35" strokeOpacity={0.25} />
          <path d={line("revenue")} fill="none" stroke={SERIES.revenue} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <path d={line("profit")} fill="none" stroke={SERIES.profit} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {/* End markers */}
          <circle cx={x(points.length - 1)} cy={y(last.revenue)} r={4} fill={SERIES.revenue} stroke="#fffdf8" strokeWidth={2} />
          <circle cx={x(points.length - 1)} cy={y(last.profit)} r={4} fill={SERIES.profit} stroke="#fffdf8" strokeWidth={2} />
          {hover !== null && (
            <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} stroke="#152b35" strokeOpacity={0.35} strokeDasharray="3 3" />
          )}
          <text x={PAD.l} y={H - 4} fontSize={9} fill="#5b7480">
            {coins(min)}
          </text>
          <text x={PAD.l} y={PAD.t - 4} fontSize={9} fill="#5b7480">
            {coins(max)}
          </text>
        </svg>
        {h && hover !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 rounded-xl bg-navy px-2.5 py-1.5 text-[11px] font-bold text-cream shadow-lg"
            style={{ left: `${Math.min(70, Math.max(0, (x(hover) / W) * 100 - 15))}%` }}
          >
            <div>
              {t("rep.legendRevenue")}: {coins(h.revenue)}
            </div>
            <div>
              {t("rep.legendProfit")}: {coins(h.profit)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Profit (per minute) at each possible price — shows the "sweet spot" between price and demand. */
export function PriceCurve({
  data,
  current,
  best,
}: {
  data: { price: number; profit: number }[];
  current: number;
  best: number;
}) {
  const { t, coins, price } = useI18n();
  const [hover, setHover] = useState<number | null>(null);
  const [min, max] = niceRange(data.map((d) => d.profit));
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const bw = iw / data.length;
  const y = (v: number) => PAD.t + (1 - (v - min) / (max - min)) * ih;
  const zero = y(0);
  const hd = hover !== null ? data[hover] : null;

  return (
    <div className="relative" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={t("price.chart")} onPointerLeave={() => setHover(null)}>
        <line x1={PAD.l} x2={W - PAD.r} y1={zero} y2={zero} stroke="#152b35" strokeOpacity={0.25} />
        {data.map((d, i) => {
          const top = Math.min(y(d.profit), zero);
          const height = Math.max(1, Math.abs(y(d.profit) - zero));
          const isCur = Math.abs(d.price - current) < 1e-6;
          const isBest = Math.abs(d.price - best) < 1e-6;
          return (
            <g key={d.price} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)}>
              {/* Hit target wider than the bar */}
              <rect x={PAD.l + i * bw} y={PAD.t} width={bw} height={ih} fill="transparent" />
              <rect
                x={PAD.l + i * bw + 1}
                y={top}
                width={Math.max(1, bw - 2)}
                height={height}
                rx={Math.min(3, bw / 3)}
                fill={d.profit < 0 ? "#ef7e63" : isCur ? "#152b35" : isBest ? "#3fae80" : "#70d6a9"}
                opacity={hover === null || hover === i ? 1 : 0.6}
              />
            </g>
          );
        })}
        <text x={PAD.l} y={H - 4} fontSize={9} fill="#5b7480">
          {price(data[0].price)}
        </text>
        <text x={W - PAD.r} y={H - 4} fontSize={9} fill="#5b7480" textAnchor="end">
          {price(data[data.length - 1].price)}
        </text>
      </svg>
      {hd && (
        <div className="pointer-events-none absolute end-0 top-0 rounded-xl bg-navy px-2.5 py-1.5 text-[11px] font-bold text-cream shadow-lg">
          {t("metric.price")}: {price(hd.price)} → {t("price.estProfit")}: {t("metric.perHour", { n: coins(hd.profit) })}
        </div>
      )}
    </div>
  );
}
