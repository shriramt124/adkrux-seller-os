"use client";

import { useNavigate } from "@/lib/router.tsx";
import { useMemo } from "react";
import { useApp } from "@/lib/store.tsx";
import { useScale } from "@/lib/hooks.ts";
import { inrFull, pct, units as fmtUnits } from "@/lib/format.ts";
import { PageHeader } from "@/components/PageHeader";
import { DashboardTop } from "@/components/Dashboard";
import { CATEGORY_COLOR } from "@/components/charts";
import { CategoryPanel, useCategoryRows } from "@/components/blocks";
import { DataTable, Delta, downloadCsv, Panel, tableCsv, useCmpColumns, type Column } from "@/components/ui";

type Row = ReturnType<typeof useCategoryRows>[number];

export default function CategoriesPage() {
  const rows = useCategoryRows();
  const scale = useScale();
  const { drr, setCategory } = useApp();
  const navigate = useNavigate();
  const allColumns = useMemo<Column<Row>[]>(() => [
    { key: "category", label: "Category", sortValue: (r) => r.category, render: (r) => <span className="cat"><i style={{ background: CATEGORY_COLOR[r.category] }} /><strong>{r.category}</strong></span> },
    { key: "asins", label: "ASINs", align: "right", sortValue: (r) => r.asins, render: (r) => r.asins },
    { key: "sales", label: "Sales", align: "right", sortValue: (r) => r.cur.sales, csv: (r) => Math.round(scale(r.cur).sales), render: (r) => <strong>{inrFull(scale(r.cur).sales)}</strong> },
    { key: "prior", label: "Prior sales", align: "right", sortValue: (r) => r.prior.sales, csv: (r) => Math.round(scale(r.prior).sales), cellClass: () => "muted", render: (r) => inrFull(scale(r.prior).sales) },
    { key: "change", label: "Sales change", align: "right", sortValue: (r) => r.change, csv: (r) => r.change.toFixed(1), render: (r) => <Delta value={r.change} /> },
    { key: "units", label: "Units", align: "right", sortValue: (r) => r.cur.units, csv: (r) => scale(r.cur).units.toFixed(drr ? 2 : 0), render: (r) => fmtUnits(scale(r.cur).units, drr) },
    { key: "spend", label: "Ad spend", align: "right", sortValue: (r) => r.cur.spend, csv: (r) => Math.round(scale(r.cur).spend), render: (r) => inrFull(scale(r.cur).spend) },
    { key: "tacos", label: "TACoS", align: "right", sortValue: (r) => r.tacos, csv: (r) => r.tacos.toFixed(2), render: (r) => pct(r.tacos) },
    { key: "share", label: "Sales share", align: "right", sortValue: (r) => r.share, csv: (r) => r.share.toFixed(2), render: (r) => pct(r.share) },
  ], [scale, drr]);
  const columns = useCmpColumns(allColumns);
  return (
    <>
      <PageHeader title="Category performance" onExport={() => downloadCsv("adkrux-categories.csv", tableCsv(columns, rows))} />
      <DashboardTop side={<CategoryPanel />} />
      <Panel flush title="Sales by category" note="Select a category to see its products.">
        <DataTable columns={columns} rows={rows} rowKey={(r) => r.category} defaultSort={{ key: "sales", dir: "desc" }}
          onRowClick={(r) => { setCategory(r.category); navigate("/products"); }} rowLabel={(r) => `Show ${r.category} products`}
          footer={`${rows.length} categories`} />
      </Panel>
    </>
  );
}
