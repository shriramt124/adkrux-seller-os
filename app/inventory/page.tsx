"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { CHANNELS, SKUS } from "@/lib/data/seed.ts";
import { fmtDay, LAST_DAY } from "@/lib/dates.ts";
import { days as fmtDays, num, units as fmtUnits } from "@/lib/format.ts";
import { listingId } from "@/lib/metrics.ts";
import { useSkuRows, type SkuRow } from "@/lib/hooks.ts";
import { PageHeader } from "@/components/PageHeader";
import { DataTable, downloadCsv, Panel, SearchBox, tableCsv, type Column } from "@/components/ui";

export default function InventoryPage() {
  const { openDialog, mapping, channel } = useApp();
  const rows = useSkuRows();
  const [q, setQ] = useState("");

  const columns = useMemo<Column<SkuRow>[]>(() => [
    { key: "sku", label: "Product / SKU", sortValue: (r) => r.sku, csv: (r) => `${r.sku} ${r.name}`, render: (r) => <span className="sku"><strong>{r.sku}</strong><small>{r.name}</small></span> },
    ...CHANNELS.map((c, i): Column<SkuRow> => ({
      key: c, label: c, align: "right", sortValue: (r) => r.stockByChannel[i],
      cellClass: () => (channel !== null && channel !== i ? "muted" : undefined),
      render: (r) => fmtUnits(r.stockByChannel[i]),
    })),
    { key: "stock", label: "Stock", align: "right", sortValue: (r) => r.stock, render: (r) => <strong>{fmtUnits(r.stock)}</strong> },
    { key: "upd", label: "Units / day", align: "right", sortValue: (r) => r.unitsPerDay, csv: (r) => r.unitsPerDay.toFixed(2), render: (r) => num(r.unitsPerDay) },
    { key: "cover", label: "Days of cover", align: "right", sortValue: (r) => r.cover, csv: (r) => r.cover.toFixed(1), cellClass: (r) => (r.cover < 7 ? "cell-warn" : undefined), render: (r) => fmtDays(r.cover) },
  ], [channel]);

  const needle = q.trim().toLowerCase();
  const shown = rows.filter((r) => !needle || `${r.sku} ${r.name} ${[0, 1, 2].map((c) => listingId(r.s, c, mapping)).join(" ")}`.toLowerCase().includes(needle));
  const low = rows.filter((r) => r.cover < 7).length;

  return (
    <>
      <PageHeader title="Inventory" onExport={() => downloadCsv("adkrux-inventory.csv", tableCsv(columns, shown))} />
      <Panel flush title="Stock by product" actions={<SearchBox value={q} onChange={setQ} placeholder="Find SKU or listing ID" />}
        note={`Latest stock as of ${fmtDay(LAST_DAY)}. Cover uses the selected sales period, and anything under 7 days is flagged${low ? ` (${low} ${low === 1 ? "product" : "products"} now)` : ""}.`}>
        <DataTable columns={columns} rows={shown} rowKey={(r) => r.sku} defaultSort={{ key: "cover", dir: "asc" }}
          onRowClick={(r) => openDialog({ kind: "product", sku: r.s })} rowLabel={(r) => `Open ${SKUS[r.s].name}`} footer={`${shown.length} ${shown.length === 1 ? "row" : "rows"}, actual totals`} />
      </Panel>
    </>
  );
}
