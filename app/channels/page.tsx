"use client";

import { useNavigate } from "@/lib/router.tsx";
import { useMemo } from "react";
import { useApp } from "@/lib/store.tsx";
import { CHANNELS } from "@/lib/data/seed.ts";
import { channelTotals, tacos, type Totals } from "@/lib/metrics.ts";
import { fmtDay } from "@/lib/dates.ts";
import { inrFull, pct } from "@/lib/format.ts";
import { PageHeader } from "@/components/PageHeader";
import { ChannelCards, ChannelTabs } from "@/components/Channels";
import { DataTable, downloadCsv, tableCsv, type Column } from "@/components/ui";

interface Row { day: number; ch: Totals[] }

export default function ChannelsByDate() {
  const { start, end, scope, focusDay } = useApp();
  const navigate = useNavigate();
  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    for (let d = start; d <= end; d++) out.push({ day: d, ch: [0, 1, 2].map((c) => channelTotals(c, d, d, scope)) });
    return out;
  }, [start, end, scope]);

  const columns = useMemo<Column<Row>[]>(() => [
    { key: "date", label: "Date", sortValue: (r) => r.day, csv: (r) => fmtDay(r.day), render: (r) => <strong>{fmtDay(r.day)}</strong> },
    ...[0, 1, 2].flatMap((c): Column<Row>[] => [
      { key: `s${c}`, label: "Sales", align: "right", cellClass: () => "col-start", sortValue: (r) => r.ch[c].sales, csv: (r) => Math.round(r.ch[c].sales), render: (r) => inrFull(r.ch[c].sales) },
      { key: `p${c}`, label: "Spend", align: "right", sortValue: (r) => r.ch[c].spend, csv: (r) => Math.round(r.ch[c].spend), render: (r) => inrFull(r.ch[c].spend) },
      { key: `t${c}`, label: "TACoS", align: "right", sortValue: (r) => tacos(r.ch[c]), csv: (r) => tacos(r.ch[c]).toFixed(2), render: (r) => pct(tacos(r.ch[c])) },
    ]),
  ], []);

  const csv = () => {
    const t = tableCsv(columns, rows);
    t[0] = ["Date", ...CHANNELS.flatMap((c) => [`${c} sales`, `${c} spend`, `${c} TACoS`])];
    downloadCsv("adkrux-channels-by-date.csv", t);
  };

  return (
    <>
      <PageHeader title="Channel sales" onExport={csv} />
      <ChannelCards />
      <ChannelTabs>
        <header className="panel__head"><h2 className="panel__title">Daily channel performance</h2></header>
        <p className="panel__note">Each row covers one day. Select a date to compare units by SKU on that day.</p>
        <DataTable columns={columns} rows={rows} rowKey={(r) => String(r.day)} defaultSort={{ key: "date", dir: "desc" }}
          groups={[{ label: "", span: 1 }, ...CHANNELS.map((c) => ({ label: c, span: 3 }))]}
          onRowClick={(r) => { focusDay(r.day); navigate("/channels/sku"); }} rowLabel={(r) => `Compare SKUs on ${fmtDay(r.day)}`}
          footer={`${rows.length} ${rows.length === 1 ? "row" : "rows"}, actual totals`} />
      </ChannelTabs>
    </>
  );
}
