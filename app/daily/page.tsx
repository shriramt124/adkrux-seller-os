"use client";

import { useMemo } from "react";
import { useApp } from "@/lib/store.tsx";
import { dailyTotals, change, tacos } from "@/lib/metrics.ts";
import { fmtDay } from "@/lib/dates.ts";
import { inrFull, pct, units as fmtUnits } from "@/lib/format.ts";
import { PageHeader } from "@/components/PageHeader";
import { DashboardTop } from "@/components/Dashboard";
import { RankBars } from "@/components/charts";
import { DataTable, Delta, downloadCsv, Panel, tableCsv, useCmpColumns, type Column } from "@/components/ui";

interface Row { day: number; prior: number; cur: { sales: number; units: number; spend: number }; priorSales: number; change: number; tacos: number; share: number }

export default function DailyPage() {
  const { start, end, cmpStart, cmpEnd, scope, focusDay } = useApp();
  const rows = useMemo<Row[]>(() => {
    const cur = dailyTotals(start, end, scope);
    const prior = dailyTotals(cmpStart, cmpEnd, scope);
    const total = cur.reduce((a, d) => a + d.sales, 0) || 1;
    return cur.map((d, i) => ({
      day: start + i, prior: cmpStart + i, cur: d, priorSales: prior[i]?.sales ?? 0,
      change: change(d.sales, prior[i]?.sales ?? 0), tacos: tacos(d), share: (d.sales / total) * 100,
    }));
  }, [start, end, cmpStart, cmpEnd, scope]);

  const allColumns = useMemo<Column<Row>[]>(() => [
    { key: "date", label: "Date", sortValue: (r) => r.day, csv: (r) => fmtDay(r.day), render: (r) => <strong>{fmtDay(r.day)}</strong> },
    { key: "pdate", label: "Prior date", sortValue: (r) => r.prior, csv: (r) => fmtDay(r.prior), cellClass: () => "muted", render: (r) => fmtDay(r.prior) },
    { key: "sales", label: "Sales", align: "right", sortValue: (r) => r.cur.sales, csv: (r) => Math.round(r.cur.sales), render: (r) => <strong>{inrFull(r.cur.sales)}</strong> },
    { key: "psales", label: "Prior sales", align: "right", sortValue: (r) => r.priorSales, csv: (r) => Math.round(r.priorSales), cellClass: () => "muted", render: (r) => inrFull(r.priorSales) },
    { key: "change", label: "Sales change", align: "right", sortValue: (r) => r.change, csv: (r) => r.change.toFixed(1), render: (r) => <Delta value={r.change} /> },
    { key: "units", label: "Units", align: "right", sortValue: (r) => r.cur.units, csv: (r) => Math.round(r.cur.units), render: (r) => fmtUnits(r.cur.units) },
    { key: "spend", label: "Ad spend", align: "right", sortValue: (r) => r.cur.spend, csv: (r) => Math.round(r.cur.spend), render: (r) => inrFull(r.cur.spend) },
    { key: "tacos", label: "TACoS", align: "right", sortValue: (r) => r.tacos, csv: (r) => r.tacos.toFixed(2), render: (r) => pct(r.tacos) },
    { key: "share", label: "Sales share", align: "right", sortValue: (r) => r.share, csv: (r) => r.share.toFixed(2), render: (r) => pct(r.share) },
  ], []);
  const columns = useCmpColumns(allColumns);

  const top = [...rows].sort((a, b) => b.cur.sales - a.cur.sales).slice(0, 5);
  return (
    <>
      <PageHeader title="Daily sales" onExport={() => downloadCsv("adkrux-daily-sales.csv", tableCsv(columns, rows))} />
      <DashboardTop side={
        <Panel title="Days by total sales" className="panel--side">
          <RankBars items={top.map((r) => ({ key: String(r.day), label: fmtDay(r.day), value: r.cur.sales, display: inrFull(r.cur.sales) }))}
            onPick={(k) => focusDay(Number(k))} />
        </Panel>
      } />
      <Panel flush title="Daily breakdown" note="Select a date to look at that day on its own.">
        <DataTable columns={columns} rows={rows} rowKey={(r) => String(r.day)} defaultSort={{ key: "date", dir: "desc" }} pageSize={10}
          onRowClick={(r) => focusDay(r.day)} rowLabel={(r) => `Show ${fmtDay(r.day)} only`} />
      </Panel>
    </>
  );
}
