"use client";

import { useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { useScale, useSkuRows } from "@/lib/hooks.ts";
import { inrFull } from "@/lib/format.ts";
import { PageHeader } from "@/components/PageHeader";
import { DashboardTop } from "@/components/Dashboard";
import { RankBars } from "@/components/charts";
import { useProductColumns } from "@/components/blocks";
import { DataTable, downloadCsv, Panel, SearchBox, tableCsv } from "@/components/ui";

export default function ProductsPage() {
  const { openDialog } = useApp();
  const rows = useSkuRows();
  const scale = useScale();
  const columns = useProductColumns();
  const [q, setQ] = useState("");
  const shown = rows.filter((r) => `${r.name} ${r.sku} ${r.asin}`.toLowerCase().includes(q.trim().toLowerCase()));
  const top = [...rows].sort((a, b) => b.cur.sales - a.cur.sales).slice(0, 5);
  return (
    <>
      <PageHeader title="ASIN performance" onExport={() => downloadCsv("adkrux-asin-performance.csv", tableCsv(columns, shown))} />
      <DashboardTop side={
        <Panel title="Products by total sales" className="panel--side">
          <RankBars items={top.map((r) => ({ key: String(r.s), label: r.name, value: r.cur.sales, display: inrFull(scale(r.cur).sales) }))}
            onPick={(k) => openDialog({ kind: "product", sku: Number(k) })} />
        </Panel>
      } />
      <Panel flush title="All products" actions={<SearchBox value={q} onChange={setQ} />}>
        <DataTable columns={columns} rows={shown} rowKey={(r) => r.sku} defaultSort={{ key: "sales", dir: "desc" }} pageSize={10}
          onRowClick={(r) => openDialog({ kind: "product", sku: r.s })} rowLabel={(r) => `Open ${r.name}`} />
      </Panel>
    </>
  );
}
