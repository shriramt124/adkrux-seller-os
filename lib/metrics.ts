import { buildDataset, cell, N_CH, N_SKU, type Metric } from "./data/dataset.ts";
import { SKUS } from "./data/seed.ts";
import { N_DAYS } from "./dates.ts";

let pre: Record<Metric, Float64Array> | null = null;

function prefix(): Record<Metric, Float64Array> {
  if (pre) return pre;
  const ds = buildDataset();
  const make = (arr: Float64Array) => {
    const out = new Float64Array(N_SKU * N_CH * (N_DAYS + 1));
    for (let l = 0; l < N_SKU; l++)
      for (let c = 0; c < N_CH; c++) {
        const base = (l * N_CH + c) * (N_DAYS + 1);
        let run = 0;
        for (let d = 0; d < N_DAYS; d++) {
          run += arr[cell(l, c, d)];
          out[base + d + 1] = run;
        }
      }
    return out;
  };
  pre = { sales: make(ds.sales), units: make(ds.units), spend: make(ds.spend) };
  return pre;
}

/** mapping[channel][sku] = index of the listing (by original SKU) the master SKU uses on that channel. */
export type Mapping = number[][];
export const DEFAULT_MAPPING: Mapping = [0, 1, 2].map(() => SKUS.map((_, i) => i));

export interface Scope {
  channel: number | null;
  category: string | null;
  mapping: Mapping;
}

export interface Totals {
  sales: number;
  units: number;
  spend: number;
}

export const zero = (): Totals => ({ sales: 0, units: 0, spend: 0 });

export function listingSum(metric: Metric, listing: number, ch: number, a: number, b: number): number {
  const p = prefix()[metric];
  const lo = Math.max(0, a);
  const hi = Math.min(N_DAYS - 1, b);
  if (hi < lo) return 0;
  const base = (listing * N_CH + ch) * (N_DAYS + 1);
  return p[base + hi + 1] - p[base + lo];
}

export function channelsIn(scope: Scope): number[] {
  return scope.channel === null ? [0, 1, 2] : [scope.channel];
}

export function skusIn(scope: Scope): number[] {
  return SKUS.map((_, i) => i).filter((i) => !scope.category || SKUS[i].category === scope.category);
}

export function skuChannel(s: number, ch: number, a: number, b: number, mapping: Mapping): Totals {
  const l = mapping[ch][s];
  return {
    sales: listingSum("sales", l, ch, a, b),
    units: listingSum("units", l, ch, a, b),
    spend: listingSum("spend", l, ch, a, b),
  };
}

export function skuTotals(s: number, a: number, b: number, scope: Scope): Totals {
  const t = zero();
  for (const c of channelsIn(scope)) {
    const v = skuChannel(s, c, a, b, scope.mapping);
    t.sales += v.sales;
    t.units += v.units;
    t.spend += v.spend;
  }
  return t;
}

export function scopeTotals(a: number, b: number, scope: Scope): Totals {
  const t = zero();
  for (const s of skusIn(scope)) {
    const v = skuTotals(s, a, b, scope);
    t.sales += v.sales;
    t.units += v.units;
    t.spend += v.spend;
  }
  return t;
}

export function channelTotals(ch: number, a: number, b: number, scope: Scope): Totals {
  return scopeTotals(a, b, { ...scope, channel: ch });
}

/** One Totals entry per day from a to b. */
export function dailyTotals(a: number, b: number, scope: Scope): Totals[] {
  const out: Totals[] = [];
  for (let d = a; d <= b; d++) out.push(scopeTotals(d, d, scope));
  return out;
}

export function stockFor(s: number, scope: Scope): { byChannel: number[]; total: number } {
  const byChannel = [0, 1, 2].map((c) => SKUS[scope.mapping[c][s]].stock[c]);
  const total = channelsIn(scope).reduce((a, c) => a + byChannel[c], 0);
  return { byChannel, total };
}

export function listingId(s: number, ch: number, mapping: Mapping): string {
  return SKUS[mapping[ch][s]].ids[ch];
}

export const tacos = (t: Totals) => (t.sales > 0 ? (t.spend / t.sales) * 100 : NaN);
export const change = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : NaN);
