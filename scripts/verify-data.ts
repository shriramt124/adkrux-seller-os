import { buildDataset, cell, CUR_START, PRIOR_START, N_SKU, N_CH, WINDOW } from "../lib/data/dataset.ts";
import { SKUS, CURRENT_DAYS } from "../lib/data/seed.ts";
import { N_DAYS } from "../lib/dates.ts";

const ds = buildDataset();
const tot = (arr: Float64Array, s: number, a: number, b: number) => {
  let t = 0;
  for (let c = 0; c < N_CH; c++) for (let d = a; d <= b; d++) t += arr[cell(s, c, d)];
  return t;
};
let bad = 0;
const check = (label: string, got: number, want: number, tol = 0.5) => {
  if (Math.abs(got - want) > tol) { bad++; console.log("MISMATCH", label, got.toFixed(2), want); }
};
let cs = 0, cu = 0, cp = 0, ps = 0, pu = 0, pp = 0;
for (let s = 0; s < N_SKU; s++) {
  const k = SKUS[s];
  check(k.sku + " cur sales", tot(ds.sales, s, CUR_START, N_DAYS - 1), k.cur.sales);
  check(k.sku + " cur units", tot(ds.units, s, CUR_START, N_DAYS - 1), k.cur.units);
  check(k.sku + " cur spend", tot(ds.spend, s, CUR_START, N_DAYS - 1), k.cur.spend);
  check(k.sku + " prior sales", tot(ds.sales, s, PRIOR_START, CUR_START - 1), k.prior.sales);
  const lt = tot(ds.sales, s, 0, N_DAYS - 1);
  check(k.sku + " lifetime", lt, k.lifetime.sales, 1);
  const ltSpend = tot(ds.spend, s, 0, N_DAYS - 1);
  check(k.sku + " LT tacos", Math.round((ltSpend / lt) * 10000) / 100, k.lifetime.tacos, 0.006);
  cs += tot(ds.sales, s, CUR_START, N_DAYS - 1); cu += tot(ds.units, s, CUR_START, N_DAYS - 1); cp += tot(ds.spend, s, CUR_START, N_DAYS - 1);
  ps += tot(ds.sales, s, PRIOR_START, CUR_START - 1); pu += tot(ds.units, s, PRIOR_START, CUR_START - 1); pp += tot(ds.spend, s, PRIOR_START, CUR_START - 1);
  for (let i = 0; i < ds.sales.length; i++) if (!(ds.sales[i] >= 0) || !(ds.spend[i] >= 0) || !(ds.units[i] >= 0)) { bad++; console.log("negative/NaN at", i); break; }
}
for (let j = 0; j < WINDOW; j++) {
  let day = 0, prior = 0, u = 0;
  for (let s = 0; s < N_SKU; s++) for (let c = 0; c < N_CH; c++) {
    day += ds.sales[cell(s, c, CUR_START + j)];
    prior += ds.sales[cell(s, c, PRIOR_START + j)];
    u += ds.units[cell(s, c, CUR_START + j)];
  }
  const r = CURRENT_DAYS[j];
  check("day " + j + " sales", day, r[0] + r[2] + r[4], 2);
  check("day " + j + " prior", prior, r[7], 2);
  check("day " + j + " units", u, r[6], 0.6);
}
console.log({ cs, cu, cp, ps, pu, pp, tacos: (cp / cs) * 100, priorTacos: (pp / ps) * 100 });
console.log(bad ? `${bad} problems` : "all reference totals match");
process.exit(bad ? 1 : 0);
