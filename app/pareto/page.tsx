"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { SKUS } from "@/lib/data/seed.ts";
import { dayToISO, fmtDay, isoToDay, LAST_DAY } from "@/lib/dates.ts";
import { skusIn, skuTotals, stockFor, tacos } from "@/lib/metrics.ts";
import { inrFull, pct, units as fmtUnits } from "@/lib/format.ts";
import { PageHeader } from "@/components/PageHeader";
import { DataTable, downloadCsv, Panel, SearchBox, tableCsv, type Column } from "@/components/ui";

interface Row { s: number; sku: string; name: string; lt: number; l30: number; ltRank: number; l30Rank: number; ltTacos: number; l30Tacos: number; stock: number }

export default function ParetoPage() {
  const { scope, openDialog } = useApp();
  const [asOf, setAsOf] = useState(LAST_DAY);
  const [q, setQ] = useState("");
  const l30Start = Math.max(0, asOf - 29);

  const rows = useMemo<Row[]>(() => {
    const base = skusIn(scope).map((s) => {
      const lt = skuTotals(s, 0, asOf, scope);
      const l30 = skuTotals(s, l30Start, asOf, scope);
      return { s, sku: SKUS[s].sku, name: SKUS[s].name, lt: lt.sales, l30: l30.sales, ltTacos: tacos(lt), l30Tacos: tacos(l30), stock: stockFor(s, scope).total, ltRank: 0, l30Rank: 0 };
    });
    [...base].sort((a, b) => b.lt - a.lt).forEach((r, i) => (r.ltRank = i + 1));
    [...base].sort((a, b) => b.l30 - a.l30).forEach((r, i) => (r.l30Rank = i + 1));
    return base;
  }, [scope, asOf, l30Start]);

  const columns = useMemo<Column<Row>[]>(() => [
    { key: "product", label: "Product / SKU", sortValue: (r) => r.sku, csv: (r) => `${r.sku} ${r.name}`, render: (r) => <span className="sku"><strong>{r.sku}</strong><small>{r.name}</small></span> },
    { key: "lt", label: "Lifetime sales", align: "right", sortValue: (r) => r.lt, csv: (r) => Math.round(r.lt), render: (r) => inrFull(r.lt) },
    { key: "l30", label: "L30D sales", align: "right", sortValue: (r) => r.l30, csv: (r) => Math.round(r.l30), render: (r) => inrFull(r.l30) },
    { key: "ltRank", label: "LT rank", align: "right", sortValue: (r) => r.ltRank, render: (r) => `#${r.ltRank}` },
    {
      key: "l30Rank", label: "L30D rank", align: "right", sortValue: (r) => r.l30Rank,
      cellClass: (r) => (r.l30Rank < r.ltRank ? "cell-good" : r.l30Rank > r.ltRank ? "cell-warn" : undefined),
      render: (r) => (
        <span title={r.l30Rank < r.ltRank ? "Ranks higher in the last 30 days" : r.l30Rank > r.ltRank ? "Ranks lower in the last 30 days" : undefined}>#{r.l30Rank}</span>
      ),
    },
    { key: "ltTacos", label: "LT TACoS", align: "right", sortValue: (r) => r.ltTacos, csv: (r) => r.ltTacos.toFixed(2), render: (r) => pct(r.ltTacos) },
    { key: "l30Tacos", label: "L30D TACoS", align: "right", sortValue: (r) => r.l30Tacos, csv: (r) => r.l30Tacos.toFixed(2), render: (r) => pct(r.l30Tacos) },
    { key: "stock", label: "Current stock", align: "right", sortValue: (r) => r.stock, render: (r) => fmtUnits(r.stock) },
  ], []);

  const shown = rows.filter((r) => {
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    return `${r.sku} ${r.name} ${SKUS[r.s].ids.join(" ")}`.toLowerCase().includes(needle);
  });

  return (
    <>
      <PageHeader title="Sales Pareto" subtitle="Actual sales, ranked by lifetime sales" period={false}
        extra={
          <label className="asof">
            <span>As of</span>
            <input type="date" aria-label="Pareto end date" value={dayToISO(asOf)} min={dayToISO(29)} max={dayToISO(LAST_DAY)}
              onChange={(e) => { const d = isoToDay(e.target.value); if (d !== null && d >= 29 && d <= LAST_DAY) setAsOf(d); }} />
          </label>
        }
        onExport={() => downloadCsv("adkrux-pareto.csv", tableCsv(columns, shown))} />
      <Panel flush title="Lifetime vs last 30 days" actions={<SearchBox value={q} onChange={setQ} placeholder="Find SKU or listing ID" />}
        note={`Through ${fmtDay(asOf)}. Lifetime starts ${fmtDay(0)} (${asOf + 1} days) and the last 30 days start ${fmtDay(l30Start)}. Products are ranked by total sales within your filters; green marks a product climbing in the last 30 days, amber one slipping.`}>
        <DataTable columns={columns} rows={shown} rowKey={(r) => r.sku} defaultSort={{ key: "lt", dir: "desc" }}
          onRowClick={(r) => openDialog({ kind: "product", sku: r.s })} rowLabel={(r) => `Open ${r.name}`} footer={`${shown.length} ${shown.length === 1 ? "row" : "rows"}, actual totals`} />
      </Panel>
    </>
  );
}
