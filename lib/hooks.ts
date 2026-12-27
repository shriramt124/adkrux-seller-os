"use client";

import { useMemo } from "react";
import { SKUS, type CategoryId } from "./data/seed.ts";
import { change, listingId, scopeTotals, skusIn, skuTotals, stockFor, tacos, type Totals } from "./metrics.ts";
import { useApp } from "./store.tsx";

export interface SkuRow {
  s: number;
  sku: string;
  name: string;
  category: CategoryId;
  asin: string;
  cur: Totals;
  prior: Totals;
  tacos: number;
  priorTacos: number;
  salesChange: number;
  stock: number;
  stockByChannel: number[];
  unitsPerDay: number;
  cover: number;
}

/** Scales sales, units and spend to a per-day figure when DRR is on. */
export function useScale() {
  const { drr, days } = useApp();
  return (t: Totals): Totals => (drr ? { sales: t.sales / days, units: t.units / days, spend: t.spend / days } : t);
}

export function useSkuRows(): SkuRow[] {
  const { start, end, cmpStart, cmpEnd, scope, days } = useApp();
  return useMemo(() => {
    return skusIn(scope).map((s) => {
      const cur = skuTotals(s, start, end, scope);
      const prior = skuTotals(s, cmpStart, cmpEnd, scope);
      const st = stockFor(s, scope);
      const unitsPerDay = cur.units / days;
      return {
        s,
        sku: SKUS[s].sku,
        name: SKUS[s].name,
        category: SKUS[s].category,
        asin: listingId(s, 0, scope.mapping),
        cur,
        prior,
        tacos: tacos(cur),
        priorTacos: tacos(prior),
        salesChange: change(cur.sales, prior.sales),
        stock: st.total,
        stockByChannel: st.byChannel,
        unitsPerDay,
        cover: unitsPerDay > 0 ? st.total / unitsPerDay : Infinity,
      };
    });
  }, [start, end, cmpStart, cmpEnd, scope, days]);
}

export function useTotals() {
  const { start, end, cmpStart, cmpEnd, scope } = useApp();
  return useMemo(() => ({ cur: scopeTotals(start, end, scope), prior: scopeTotals(cmpStart, cmpEnd, scope) }), [start, end, cmpStart, cmpEnd, scope]);
}

export function useStockAlerts(): SkuRow[] {
  const rows = useSkuRows();
  return useMemo(() => rows.filter((r) => r.cover < 7).sort((a, b) => a.cover - b.cover), [rows]);
}
