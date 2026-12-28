"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { fmtDayShort, fmtMonthYear, fmtRange } from "@/lib/dates.ts";
import { fmtMetric, inrAxis, num, type MetricKey } from "@/lib/format.ts";

export const METRIC_COLOR: Record<MetricKey, string> = {
  sales: "var(--c-sales)",
  units: "var(--c-units)",
  spend: "var(--c-spend)",
  tacos: "var(--c-tacos)",
};

/** Smooth path through points (monotone-ish cubic). */
function smooth(pts: [number, number][]) {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M${pts[0][0]},${pts[0][1]}`;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[Math.max(0, i - 1)];
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const [x3, y3] = pts[Math.min(pts.length - 1, i + 2)];
    const t = 0.18;
    d += ` C${x1 + (x2 - x0) * t},${y1 + (y2 - y0) * t} ${x2 - (x3 - x1) * t},${y2 - (y3 - y1) * t} ${x2},${y2}`;
  }
  return d;
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  for (const s of steps) if (s * p >= v) return s * p;
  return 10 * p;
}

export function Sparkline({ values, color }: { values: number[]; color: string }) {
  const id = useId();
  if (values.length < 2) return <svg className="spark" viewBox="0 0 80 32" aria-hidden="true" />;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * 80, 29 - ((v - min) / (max - min || 1)) * 26] as [number, number]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  return (
    <svg className="spark" viewBox="0 0 80 32" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".16" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line}L80,32L0,32Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export interface TrendPoint { label: number; labelEnd: number; cur: number; prior: number; priorLabel: number; priorLabelEnd: number }

export function TrendChart({ points, metric, drr, curLabel, priorLabel }: {
  points: TrendPoint[]; metric: MetricKey; drr: boolean; curLabel: string; priorLabel: string | null;
}) {
  const showPrior = priorLabel !== null;
  // Draw at the width the chart really has, so labels stay readable on phones.
  const [W, setW] = useState(720);
  const H = W < 520 ? 230 : 280, L = W < 520 ? 44 : 54, R = 14, T = 14, B = 30;
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const box = ref.current?.parentElement;
    if (!box) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.min(1000, Math.round(e.contentRect.width)))));
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  const color = METRIC_COLOR[metric];

  const { max, ticks } = useMemo(() => {
    const m = niceMax(Math.max(1e-9, ...points.flatMap((p) => (showPrior ? [p.cur, p.prior] : [p.cur]))));
    return { max: m, ticks: [0, 0.25, 0.5, 0.75, 1].map((f) => f * m) };
  }, [points]);

  const x = (i: number) => (points.length <= 1 ? L + (W - L - R) / 2 : L + (i / (points.length - 1)) * (W - L - R));
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const cur = points.map((p, i) => [x(i), y(p.cur)] as [number, number]);
  const prior = points.map((p, i) => [x(i), y(p.prior)] as [number, number]);
  const area = cur.length ? `${smooth(cur)} L${cur[cur.length - 1][0]},${y(0)} L${cur[0][0]},${y(0)} Z` : "";
  const axisFmt = (v: number) => (metric === "tacos" ? `${num(v, 1)}%` : metric === "units" ? num(v, 0) : inrAxis(v));
  const every = Math.max(1, Math.ceil(points.length / Math.max(3, Math.floor((W - L) / 76))));
  const longSpan = points.length > 1 && points[points.length - 1].label - points[0].label > 150;
  const value = (v: number) => fmtMetric(metric, v, { drr });

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = ref.current;
    if (!svg || points.length === 0) return;
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - L) / (W - L - R)) * (points.length - 1));
    setHover(Math.min(points.length - 1, Math.max(0, i)));
  };

  const h = hover !== null ? points[hover] : null;

  return (
    <div className="trend">
      <div className="legend">
        <span className="legend__item"><i style={{ background: color }} />{curLabel}</span>
        {showPrior && <span className="legend__item legend__item--prior"><i />{priorLabel}</span>}
      </div>
      <div className="trend__plot">
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="trend__svg" role="img"
          aria-label={showPrior ? `${curLabel} compared with ${priorLabel}` : curLabel}
          onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="grid" />
              <text x={L - 10} y={y(t) + 4} textAnchor="end" className="axis">{axisFmt(t)}</text>
            </g>
          ))}
          {points.map((p, i) => (i % every === 0 || i === points.length - 1) && !(i !== points.length - 1 && points.length - 1 - i < every * 0.6) ? (
            <text key={i} x={x(i)} y={H - 8} textAnchor={i === points.length - 1 && points.length > 1 ? "end" : i === 0 && points.length > 1 ? "start" : "middle"} className="axis">{longSpan ? fmtMonthYear(p.label) : fmtDayShort(p.label)}</text>
          ) : null)}
          <path d={area} fill={color} opacity=".07" />
          {showPrior && <path d={smooth(prior)} fill="none" className="line-prior" />}
          <path d={smooth(cur)} fill="none" stroke={color} strokeWidth="2.25" strokeLinejoin="round" />
          {cur.length > 0 && <circle cx={cur[cur.length - 1][0]} cy={cur[cur.length - 1][1]} r="3.5" fill={color} />}
          {h && hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} className="crosshair" />
              {showPrior && <circle cx={x(hover)} cy={y(h.prior)} r="3.5" className="dot-prior" />}
              <circle cx={x(hover)} cy={y(h.cur)} r="4.5" fill="var(--surface)" stroke={color} strokeWidth="2" />
            </g>
          )}
        </svg>
        {h && hover !== null && (
          <div className="tip" style={{ left: `${(x(hover) / W) * 100}%` }} role="status">
            <div><span className="tip__k">{fmtRange(h.label, h.labelEnd, false)}</span><strong>{value(h.cur)}</strong></div>
            {showPrior && <div className="tip__prior"><span className="tip__k">{fmtRange(h.priorLabel, h.priorLabelEnd, false)}</span><span>{value(h.prior)}</span></div>}
          </div>
        )}
      </div>
    </div>
  );
}

export const CATEGORY_COLOR: Record<string, string> = {
  "Garbage bags": "var(--cat-1)",
  "Food storage": "var(--cat-2)",
  "Baking paper": "var(--cat-3)",
  "Kitchen wraps": "var(--cat-4)",
};

export function Donut({ items, centerLabel, centerValue, onPick }: {
  items: { label: string; value: number }[]; centerLabel: string; centerValue: string; onPick?: (label: string) => void;
}) {
  const total = items.reduce((a, b) => a + b.value, 0) || 1;
  const r = 62, sw = 22, c = 2 * Math.PI * r;
  let acc = 0;
  const gap = items.length > 1 ? 3 : 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 160 160" className="donut__svg" role="img" aria-label={`${centerLabel} by category`}>
        <g transform="rotate(-90 80 80)">
          {items.map((it) => {
            const len = (it.value / total) * c;
            const seg = (
              <circle key={it.label} cx="80" cy="80" r={r} fill="none" stroke={CATEGORY_COLOR[it.label]} strokeWidth={sw}
                strokeDasharray={`${Math.max(0, len - gap)} ${c}`} strokeDashoffset={-acc}
                className={onPick ? "donut__seg" : ""} onClick={onPick ? () => onPick(it.label) : undefined}>
                <title>{`${it.label} ${((it.value / total) * 100).toFixed(2)}%`}</title>
              </circle>
            );
            acc += len;
            return seg;
          })}
        </g>
      </svg>
      <div className="donut__center">
        <span>{centerLabel}</span>
        <strong>{centerValue}</strong>
      </div>
    </div>
  );
}

export function RankBars({ items, onPick }: { items: { key: string; label: string; value: number; display: string }[]; onPick?: (key: string) => void }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ol className="rank">
      {items.map((it) => (
        <li key={it.key}>
          <button type="button" className="rank__row" onClick={onPick ? () => onPick(it.key) : undefined}>
            <span className="rank__label">{it.label}</span>
            <span className="rank__value">{it.display}</span>
            <span className="rank__track"><span className="rank__bar" style={{ width: `${(it.value / max) * 100}%` }} /></span>
          </button>
        </li>
      ))}
    </ol>
  );
}
