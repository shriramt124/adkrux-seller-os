"use client";

import { AppLink, useNavigate } from "@/lib/router.tsx";
import { useMemo } from "react";
import { useApp } from "@/lib/store.tsx";
import { CATEGORIES } from "@/lib/data/seed.ts";
import { inrCompact, inrFull, pct, units as fmtUnits } from "@/lib/format.ts";
import { useScale, useSkuRows, type SkuRow } from "@/lib/hooks.ts";
import { CATEGORY_COLOR, Donut } from "./charts";
import { ProductThumb } from "./ProductThumb";
import { Delta, Panel, useCmpColumns, type Column } from "./ui";

export function useProductColumns(): Column<SkuRow>[] {
  const { drr, days } = useApp();
  const scale = useScale();
  const cols = useMemo<Column<SkuRow>[]>(() => [
    {
      key: "product", label: "Product / SKU", sortValue: (r) => r.name, csv: (r) => `${r.name} (${r.sku})`,
      render: (r) => (
        <span className="prod">
          <ProductThumb sku={r.sku} category={r.category} />
          <span className="prod__text"><strong>{r.name}</strong><small>{r.sku}, {r.asin}</small></span>
        </span>
      ),
    },
    { key: "category", label: "Category", sortValue: (r) => r.category, render: (r) => r.category },
    { key: "sales", label: "Sales", align: "right", sortValue: (r) => r.cur.sales, csv: (r) => Math.round(scale(r.cur).sales), render: (r) => <strong>{inrFull(scale(r.cur).sales)}</strong> },
    { key: "prior", label: "Prior sales", align: "right", sortValue: (r) => r.prior.sales, csv: (r) => Math.round(scale(r.prior).sales), cellClass: () => "muted", render: (r) => inrFull(scale(r.prior).sales) },
    { key: "change", label: "Sales change", align: "right", sortValue: (r) => r.salesChange, csv: (r) => r.salesChange.toFixed(1), render: (r) => <Delta value={r.salesChange} /> },
    { key: "units", label: "Units", align: "right", sortValue: (r) => r.cur.units, csv: (r) => scale(r.cur).units.toFixed(drr ? 2 : 0), render: (r) => fmtUnits(scale(r.cur).units, drr) },
    { key: "spend", label: "Ad spend", align: "right", sortValue: (r) => r.cur.spend, csv: (r) => Math.round(scale(r.cur).spend), render: (r) => inrFull(scale(r.cur).spend) },
    { key: "tacos", label: "TACoS", align: "right", sortValue: (r) => r.tacos, csv: (r) => r.tacos.toFixed(2), render: (r) => pct(r.tacos) },
    { key: "stock", label: "Stock", align: "right", sortValue: (r) => r.stock, cellClass: (r) => (r.cover < 7 ? "cell-warn" : undefined), render: (r) => fmtUnits(r.stock) },
  ], [drr, days, scale]);
  return useCmpColumns(cols);
}

export function useCategoryRows() {
  const rows = useSkuRows();
  return useMemo(() => {
    const total = rows.reduce((a, r) => a + r.cur.sales, 0) || 1;
    return CATEGORIES.map((c) => {
      const rs = rows.filter((r) => r.category === c);
      const cur = rs.reduce((a, r) => ({ sales: a.sales + r.cur.sales, units: a.units + r.cur.units, spend: a.spend + r.cur.spend }), { sales: 0, units: 0, spend: 0 });
      const prior = rs.reduce((a, r) => ({ sales: a.sales + r.prior.sales, units: a.units + r.prior.units, spend: a.spend + r.prior.spend }), { sales: 0, units: 0, spend: 0 });
      return { category: c, asins: rs.length, cur, prior, share: (cur.sales / total) * 100, tacos: cur.sales ? (cur.spend / cur.sales) * 100 : NaN, change: prior.sales ? ((cur.sales - prior.sales) / prior.sales) * 100 : NaN };
    }).filter((r) => r.asins > 0).sort((a, b) => b.cur.sales - a.cur.sales);
  }, [rows]);
}

export function CategoryPanel({ viewAll = false }: { viewAll?: boolean }) {
  const cats = useCategoryRows();
  const scale = useScale();
  const { drr, setCategory } = useApp();
  const navigate = useNavigate();
  const total = cats.reduce((a, c) => a + c.cur.sales, 0);
  const pick = (c: string) => { setCategory(c); navigate("/products"); };
  return (
    <Panel title="Sales by category" className="panel--side" actions={viewAll ? <AppLink href="/categories" className="link">View all</AppLink> : undefined}>
      <Donut items={cats.map((c) => ({ label: c.category, value: c.cur.sales }))} centerLabel={drr ? "Sales / day" : "Total sales"}
        centerValue={inrCompact(scale({ sales: total, units: 0, spend: 0 }).sales)} onPick={pick} />
      <ul className="legend-list">
        {cats.map((c) => (
          <li key={c.category}>
            <button type="button" onClick={() => pick(c.category)}>
              <i style={{ background: CATEGORY_COLOR[c.category] }} />
              <span>{c.category}</span>
              <strong>{inrCompact(scale(c.cur).sales)}</strong>
              <em>{c.share.toFixed(1)}%</em>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
