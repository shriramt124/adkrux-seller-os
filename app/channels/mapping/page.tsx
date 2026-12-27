"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { CHANNEL_ID_LABEL, CHANNELS, SKUS } from "@/lib/data/seed.ts";
import { DEFAULT_MAPPING, listingId, skusIn } from "@/lib/metrics.ts";
import { PageHeader } from "@/components/PageHeader";
import { ChannelTabs } from "@/components/Channels";
import { DataTable, downloadCsv, SearchBox, tableCsv, type Column } from "@/components/ui";

export default function MappingPage() {
  const { scope, mapping, openDialog, saveMapping } = useApp();
  const [q, setQ] = useState("");
  const rows = skusIn({ ...scope, channel: null });
  const changed = mapping.some((r, c) => r.some((l, s) => l !== DEFAULT_MAPPING[c][s]));

  const columns = useMemo<Column<number>[]>(() => [
    { key: "sku", label: "Master SKU", sortValue: (s) => SKUS[s].sku, csv: (s) => SKUS[s].sku, render: (s) => <span className="sku"><strong>{SKUS[s].sku}</strong><small>{SKUS[s].name}</small></span> },
    ...CHANNELS.map((c, i): Column<number> => ({
      key: c, label: CHANNEL_ID_LABEL[c], align: "right", sortValue: (s) => listingId(s, i, mapping),
      cellClass: (s) => (mapping[i][s] !== s ? "cell-good" : undefined),
      render: (s) => <span className="mono-id">{listingId(s, i, mapping)}</span>,
    })),
  ], [mapping]);

  const needle = q.trim().toLowerCase();
  const shown = rows.filter((s) => !needle || `${SKUS[s].sku} ${SKUS[s].name} ${[0, 1, 2].map((c) => listingId(s, c, mapping)).join(" ")}`.toLowerCase().includes(needle));

  return (
    <>
      <PageHeader title="SKU mapping" subtitle="All channels. Changes are saved on this device." period={false}
        onExport={() => downloadCsv("adkrux-sku-mapping.csv", tableCsv(columns, shown))} />
      <ChannelTabs>
        <header className="panel__head">
          <h2 className="panel__title">Master catalogue</h2>
          <div className="panel__actions">
            {changed && <button type="button" className="btn btn--ghost" onClick={() => saveMapping(DEFAULT_MAPPING)}>Restore original mapping</button>}
            <SearchBox value={q} onChange={setQ} placeholder="Find SKU or listing ID" />
          </div>
        </header>
        <p className="panel__note">Each listing belongs to one SKU. Select a row to change its channel mapping.</p>
        <DataTable columns={columns} rows={shown} rowKey={(s) => String(s)} defaultSort={{ key: "sku", dir: "asc" }}
          onRowClick={(s) => openDialog({ kind: "mapping", sku: s })} rowLabel={(s) => `Edit mapping for ${SKUS[s].sku}`}
          footer={`${shown.length} rows`} />
      </ChannelTabs>
    </>
  );
}
