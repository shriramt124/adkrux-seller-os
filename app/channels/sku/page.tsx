"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { CHANNELS, SKUS } from "@/lib/data/seed.ts";
import { fmtRange } from "@/lib/dates.ts";
import { listingId, skuChannel, skusIn, tacos, type Totals } from "@/lib/metrics.ts";
import { inrFull, pct, units as fmtUnits, type MetricKey } from "@/lib/format.ts";
import { useScale } from "@/lib/hooks.ts";
import { PageHeader } from "@/components/PageHeader";
import { ChannelCards, ChannelTabs } from "@/components/Channels";
import { DataTable, downloadCsv, SearchBox, tableCsv, type Column } from "@/components/ui";
import { IconChevron } from "@/components/Icons";

interface Row { s: number; ch: Totals[]; all: Totals }

const METRICS: { key: MetricKey; label: string }[] = [
  { key: "sales", label: "Total sales" }, { key: "units", label: "Units sold" }, { key: "spend", label: "Ad spend" }, { key: "tacos", label: "TACoS" },
];

export default function ChannelsBySku() {
  const { start, end, scope, mapping, drr, openDialog } = useApp();
  const scale = useScale();
  const [metric, setMetric] = useState<MetricKey>("units");
  const [q, setQ] = useState("");

  const rows = useMemo<Row[]>(() => skusIn(scope).map((s) => {
    const ch = [0, 1, 2].map((c) => skuChannel(s, c, start, end, mapping));
    const all = ch.reduce((a, b) => ({ sales: a.sales + b.sales, units: a.units + b.units, spend: a.spend + b.spend }));
    return { s, ch, all };
  }), [scope, start, end, mapping]);

  const value = (t: Totals) => (metric === "tacos" ? tacos(t) : scale(t)[metric]);
  const show = (t: Totals) => (metric === "tacos" ? pct(tacos(t)) : metric === "units" ? fmtUnits(scale(t).units, drr) : inrFull(scale(t)[metric]));

  const columns = useMemo<Column<Row>[]>(() => [
    { key: "sku", label: "Master SKU", sortValue: (r) => SKUS[r.s].sku, csv: (r) => SKUS[r.s].sku, render: (r) => <span className="sku"><strong>{SKUS[r.s].sku}</strong><small>{SKUS[r.s].name}</small></span> },
    ...CHANNELS.map((name, c): Column<Row> => ({ key: `c${c}`, label: name, align: "right", sortValue: (r) => value(r.ch[c]), render: (r) => show(r.ch[c]) })),
    { key: "all", label: "Combined", align: "right", sortValue: (r) => value(r.all), render: (r) => <strong>{show(r.all)}</strong> },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [metric, drr, scale]);

  const needle = q.trim().toLowerCase();
  const shown = rows.filter((r) => !needle || `${SKUS[r.s].sku} ${SKUS[r.s].name} ${[0, 1, 2].map((c) => listingId(r.s, c, mapping)).join(" ")}`.toLowerCase().includes(needle));

  return (
    <>
      <PageHeader title="Channel sales" onExport={() => downloadCsv("adkrux-sku-comparison.csv", tableCsv(columns, shown))} />
      <ChannelCards />
      <ChannelTabs>
        <header className="panel__head">
          <h2 className="panel__title">SKU comparison</h2>
          <div className="panel__actions">
            <label className="select">
              <select aria-label="Comparison metric" value={metric} onChange={(e) => setMetric(e.target.value as MetricKey)}>
                {METRICS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
              </select>
              <IconChevron />
            </label>
            <SearchBox value={q} onChange={setQ} placeholder="Find SKU or listing ID" />
          </div>
        </header>
        <p className="panel__note">{fmtRange(start, end, false)}, the selected period. Listings are matched by master SKU.</p>
        <DataTable key={metric} columns={columns} rows={shown} rowKey={(r) => String(r.s)} defaultSort={{ key: "all", dir: metric === "tacos" ? "asc" : "desc" }}
          onRowClick={(r) => openDialog({ kind: "product", sku: r.s })} rowLabel={(r) => `Open ${SKUS[r.s].name}`} footer={`${shown.length} rows, actual totals`} />
      </ChannelTabs>
    </>
  );
}
