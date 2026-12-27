"use client";

import { AppLink } from "@/lib/router.tsx";
import { useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { useSkuRows } from "@/lib/hooks.ts";
import { PageHeader } from "@/components/PageHeader";
import { DashboardTop } from "@/components/Dashboard";
import { CategoryPanel, useProductColumns } from "@/components/blocks";
import { DataTable, downloadCsv, Panel, SearchBox, tableCsv } from "@/components/ui";

export function OverviewScreen() {
  const { openDialog } = useApp();
  const rows = useSkuRows();
  const columns = useProductColumns();
  const [q, setQ] = useState("");
  const shown = rows.filter((r) => `${r.name} ${r.sku} ${r.asin}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <PageHeader title="Sales overview" onExport={() => downloadCsv("adkrux-sales-overview.csv", tableCsv(columns, shown))} />
      <DashboardTop side={<CategoryPanel viewAll />} />
      <Panel flush title="Product performance" actions={<><SearchBox value={q} onChange={setQ} /><AppLink href="/products" className="link">View all products</AppLink></>}>
        <DataTable columns={columns} rows={shown} rowKey={(r) => r.sku} defaultSort={{ key: "sales", dir: "desc" }} pageSize={5}
          onRowClick={(r) => openDialog({ kind: "product", sku: r.s })} rowLabel={(r) => `Open ${r.name}`} />
      </Panel>
    </>
  );
}
