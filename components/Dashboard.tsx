"use client";

import { useMemo, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { useApp } from "@/lib/store.tsx";
import { change, dailyTotals, tacos, type Totals } from "@/lib/metrics.ts";
import { fmtRange } from "@/lib/dates.ts";
import { inrCompact, units as fmtUnits, pct, type MetricKey } from "@/lib/format.ts";
import { useScale, useTotals } from "@/lib/hooks.ts";
import { METRIC_COLOR, Sparkline, TrendChart, type TrendPoint } from "./charts";
import { Delta, Panel } from "./ui";
import { IconBag, IconMegaphone, IconPercent, IconRupee } from "./Icons";

const val = (m: MetricKey, t: Totals) => (m === "tacos" ? tacos(t) : t[m]);

function useDaily() {
  const { start, end, cmpStart, cmpEnd, scope } = useApp();
  return useMemo(() => ({ cur: dailyTotals(start, end, scope), prior: dailyTotals(cmpStart, cmpEnd, scope) }), [start, end, cmpStart, cmpEnd, scope]);
}

const KPIS: { key: MetricKey; label: string; drrLabel: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { key: "sales", label: "Total sales", drrLabel: "Sales / day", icon: IconRupee },
  { key: "units", label: "Units sold", drrLabel: "Units sold", icon: IconBag },
  { key: "spend", label: "Ad spend", drrLabel: "Ad spend", icon: IconMegaphone },
  { key: "tacos", label: "TACoS", drrLabel: "TACoS", icon: IconPercent },
];

export function KpiBand() {
  const { metric, setMetric, drr, hasCmp } = useApp();
  const { cur, prior } = useTotals();
  const scale = useScale();
  const daily = useDaily();
  const c = scale(cur);
  const p = scale(prior);
  const show = (m: MetricKey, t: Totals) =>
    m === "tacos" ? pct(tacos(t)) : m === "units" ? fmtUnits(t.units, drr) : inrCompact(t[m]);

  return (
    <div className="kpis" role="group" aria-label="Choose the metric for the chart">
      {KPIS.map((k) => {
        const Icon = k.icon;
        const on = metric === k.key;
        const delta = k.key === "tacos" ? tacos(cur) - tacos(prior) : change(cur[k.key], prior[k.key]);
        return (
          <button key={k.key} type="button" aria-pressed={on} className={`kpi ${on ? "is-on" : ""}`}
            style={{ ["--kpi" as string]: METRIC_COLOR[k.key] }} onClick={() => setMetric(k.key)}>
            <span className="kpi__label"><Icon />{drr ? k.drrLabel : k.label}</span>
            <span className="kpi__value">{show(k.key, c)}</span>
            <span className="kpi__cmp">
              <Delta value={delta} unit={k.key === "tacos" ? "pp" : "%"} goodWhen={k.key === "tacos" ? "down" : k.key === "spend" ? "none" : "up"} />
              <span>{hasCmp ? `vs ${show(k.key, p)}` : "No comparison"}</span>
            </span>
            <Sparkline values={daily.cur.map((d) => val(k.key, d))} color={METRIC_COLOR[k.key]} />
          </button>
        );
      })}
    </div>
  );
}

function blocks(arr: Totals[], size: number): { from: number; to: number; t: Totals }[] {
  const out: { from: number; to: number; t: Totals }[] = [];
  for (let i = 0; i < arr.length; i += size) {
    const part = arr.slice(i, i + size);
    out.push({ from: i, to: i + part.length - 1, t: part.reduce((a, b) => ({ sales: a.sales + b.sales, units: a.units + b.units, spend: a.spend + b.spend }), { sales: 0, units: 0, spend: 0 }) });
  }
  return out;
}

export function TrendPanel() {
  const { metric, drr, start, end, cmpStart, cmpEnd, hasCmp } = useApp();
  const [weekly, setWeekly] = useState(false);
  const daily = useDaily();

  const points = useMemo<TrendPoint[]>(() => {
    const size = weekly ? 7 : 1;
    const a = blocks(daily.cur, size);
    const b = blocks(daily.prior, size);
    return a.map((blk, i) => {
      const pb = b[i];
      const per = (t: Totals, n: number) => (drr && metric !== "tacos" ? val(metric, t) / n : val(metric, t));
      return {
        label: start + blk.from,
        labelEnd: start + blk.to,
        cur: per(blk.t, blk.to - blk.from + 1),
        prior: pb ? per(pb.t, pb.to - pb.from + 1) : 0,
        priorLabel: cmpStart + (pb?.from ?? 0),
        priorLabelEnd: cmpStart + (pb?.to ?? 0),
      };
    });
  }, [daily, weekly, metric, drr, start, cmpStart]);

  const title = { sales: "Sales trend", units: "Units trend", spend: "Ad spend trend", tacos: "TACoS trend" }[metric];

  return (
    <Panel title={title} className="panel--trend" actions={
      <div className="seg seg--small" role="group" aria-label="Chart grouping">
        <button type="button" aria-pressed={!weekly} onClick={() => setWeekly(false)}>Daily</button>
        <button type="button" aria-pressed={weekly} onClick={() => setWeekly(true)}>Weekly</button>
      </div>
    }>
      <TrendChart points={points} metric={metric} drr={drr} curLabel={fmtRange(start, end, end - start > 300)} priorLabel={hasCmp ? fmtRange(cmpStart, cmpEnd, end - start > 300) : null} />
    </Panel>
  );
}

export function DashboardTop({ side }: { side: ReactNode }) {
  return (
    <>
      <KpiBand />
      <div className="split">
        <TrendPanel />
        {side}
      </div>
    </>
  );
}
