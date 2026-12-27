import { CURRENT_DAYS, PRIOR_CHANNEL_SALES, PRIOR_TOTALS, SKUS } from "./seed.ts";
import { N_DAYS, weekday } from "../dates.ts";

export const N_SKU = SKUS.length;
export const N_CH = 3;
export const WINDOW = 30;
export const CUR_START = N_DAYS - WINDOW; // 700 → 26 Nov 2026
export const PRIOR_START = CUR_START - WINDOW; // 670 → 27 Oct 2026

export type Metric = "sales" | "units" | "spend";

export interface Dataset {
  sales: Float64Array;
  units: Float64Array;
  spend: Float64Array;
}

/** Index into the flat arrays: one series per (listing, channel), 730 days long. */
export const cell = (listing: number, ch: number, day: number) => (listing * N_CH + ch) * N_DAYS + day;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Iterative proportional fitting: scales `m` so rows and columns hit their targets. */
function fit(m: number[][], rowT: number[], colT: number[], iters = 400) {
  const rows = m.length;
  const cols = m[0].length;
  const rowSum = rowT.reduce((a, b) => a + b, 0);
  const colSum = colT.reduce((a, b) => a + b, 0);
  const ct = colT.map((v) => (v * rowSum) / colSum);
  for (let it = 0; it < iters; it++) {
    for (let c = 0; c < cols; c++) {
      let s = 0;
      for (let r = 0; r < rows; r++) s += m[r][c];
      const k = s > 0 ? ct[c] / s : 0;
      for (let r = 0; r < rows; r++) m[r][c] *= k;
    }
    for (let r = 0; r < rows; r++) {
      let s = 0;
      for (let c = 0; c < cols; c++) s += m[r][c];
      const k = s > 0 ? rowT[r] / s : 0;
      for (let c = 0; c < cols; c++) m[r][c] *= k;
    }
  }
  return m;
}

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
// Channel TACoS seen in the current window; used to weight how ad spend lands by channel.
const CH_TACOS = [6.85, 10.44, 12.57];

export function buildDataset(): Dataset {
  const rng = mulberry32(20261225);
  const size = N_SKU * N_CH * N_DAYS;
  const sales = new Float64Array(size);
  const units = new Float64Array(size);
  const spend = new Float64Array(size);

  const mixShare = SKUS.map((s) => {
    const t = sum(s.mix);
    return s.mix.map((v) => v / t);
  });
  const price = SKUS.map((s) => s.cur.sales / s.cur.units);
  const noise = (spread: number) => 1 + spread * (rng() - 0.5) * 2;

  // ---- Current window: sales and spend fitted to SKU totals and channel-by-day totals.
  {
    const cols = N_CH * WINDOW;
    const seedSales = SKUS.map((_, s) =>
      Array.from({ length: cols }, (_, k) => mixShare[s][Math.floor(k / WINDOW)] * noise(0.18)),
    );
    const colSales = Array.from({ length: cols }, (_, k) => CURRENT_DAYS[k % WINDOW][2 * Math.floor(k / WINDOW)]);
    const fs = fit(seedSales, SKUS.map((s) => s.cur.sales), colSales);

    const curTacos = SKUS.map((s) => s.cur.spend / s.cur.sales);
    const seedSpend = SKUS.map((_, s) =>
      Array.from({ length: cols }, (_, k) => fs[s][k] * curTacos[s] * noise(0.2)),
    );
    const colSpend = Array.from({ length: cols }, (_, k) => CURRENT_DAYS[k % WINDOW][2 * Math.floor(k / WINDOW) + 1]);
    const fp = fit(seedSpend, SKUS.map((s) => s.cur.spend), colSpend);

    // Units: fit SKU × day, then split by channel in proportion to that day's sales.
    const seedUnits = SKUS.map((_, s) =>
      Array.from({ length: WINDOW }, (_, j) => {
        let t = 0;
        for (let c = 0; c < N_CH; c++) t += fs[s][c * WINDOW + j];
        return t / price[s];
      }),
    );
    const fu = fit(seedUnits, SKUS.map((s) => s.cur.units), CURRENT_DAYS.map((r) => r[6]));

    for (let s = 0; s < N_SKU; s++) {
      for (let j = 0; j < WINDOW; j++) {
        let daySales = 0;
        for (let c = 0; c < N_CH; c++) daySales += fs[s][c * WINDOW + j];
        for (let c = 0; c < N_CH; c++) {
          const i = cell(s, c, CUR_START + j);
          sales[i] = fs[s][c * WINDOW + j];
          spend[i] = fp[s][c * WINDOW + j];
          units[i] = daySales > 0 ? (fu[s][j] * fs[s][c * WINDOW + j]) / daySales : 0;
        }
      }
    }
  }

  // ---- Prior window: SKU totals, daily totals and channel totals are known.
  const priorSpend: number[] = [];
  {
    const dayTotals = CURRENT_DAYS.map((r) => r[7]);
    const chShare = PRIOR_CHANNEL_SALES.map((v) => v / sum(PRIOR_CHANNEL_SALES));
    const cols = N_CH * WINDOW;
    const seed = SKUS.map((_, s) =>
      Array.from({ length: cols }, (_, k) => {
        const c = Math.floor(k / WINDOW);
        // Quick commerce was a little smaller a month earlier.
        const qc = c === 0 ? 1.06 : 0.9;
        return mixShare[s][c] * qc * noise(0.18);
      }),
    );
    const colT = Array.from({ length: cols }, (_, k) => dayTotals[k % WINDOW] * chShare[Math.floor(k / WINDOW)]);
    const f = fit(seed, SKUS.map((s) => s.prior.sales), colT);

    // Spend: SH-101 is known; the rest follow each SKU's current TACoS, scaled to the total.
    const known = SKUS.reduce((a, s) => a + (s.prior.spend ?? 0), 0);
    const base = SKUS.map((s) => (s.prior.spend ? 0 : (s.prior.sales * s.cur.spend) / s.cur.sales));
    const k = (PRIOR_TOTALS.spend - known) / sum(base);
    SKUS.forEach((s, i) => priorSpend.push(s.prior.spend ?? base[i] * k));

    const knownU = SKUS.reduce((a, s) => a + (s.prior.units ?? 0), 0);
    const baseU = SKUS.map((s, i) => (s.prior.units ? 0 : s.prior.sales / price[i]));
    const ku = (PRIOR_TOTALS.units - knownU) / sum(baseU);
    const priorUnits = SKUS.map((s, i) => s.prior.units ?? baseU[i] * ku);

    for (let s = 0; s < N_SKU; s++) {
      const wSpend: number[] = [];
      for (let kk = 0; kk < cols; kk++) wSpend.push(f[s][kk] * CH_TACOS[Math.floor(kk / WINDOW)] * noise(0.15));
      const tw = sum(wSpend);
      const ts = sum(f[s]);
      for (let kk = 0; kk < cols; kk++) {
        const c = Math.floor(kk / WINDOW);
        const i = cell(s, c, PRIOR_START + (kk % WINDOW));
        sales[i] = f[s][kk];
        spend[i] = (priorSpend[s] * wSpend[kk]) / tw;
        units[i] = (priorUnits[s] * f[s][kk]) / ts;
      }
    }
  }

  // ---- Earlier history (26 Dec 2024 – 26 Oct 2026): shaped growth, scaled to lifetime totals.
  {
    const H = PRIOR_START;
    for (let s = 0; s < N_SKU; s++) {
      const sk = SKUS[s];
      const hist = sk.lifetime.sales - sk.cur.sales - sk.prior.sales;
      const hAvg = hist / H;
      const end = sk.prior.sales / WINDOW;
      const start = Math.max(2 * hAvg - end, 0.25 * end);
      const level: number[] = [];
      for (let d = 0; d < H; d++) {
        const t = d / (H - 1);
        let v = start + (end - start) * t;
        const wd = weekday(d);
        v *= wd === 0 ? 1.08 : wd === 6 ? 1.05 : 0.97;
        // Sale events: Prime Day (Jul 2025) and the Diwali run-up (Oct 2025), plus a New Year lift.
        if (d >= 198 && d <= 200) v *= 1.45;
        if (d >= 287 && d <= 298) v *= 1.28;
        if (d >= 6 && d <= 8) v *= 1.12;
        v *= noise(0.14);
        level.push(v);
      }
      const k = hist / sum(level);
      const histSpend = (sk.lifetime.tacos / 100) * sk.lifetime.sales - sk.cur.spend - priorSpend[s];
      const wS: number[] = [];
      const daySplit: number[][] = [];
      for (let d = 0; d < H; d++) {
        const t = d / (H - 1);
        const qc = 0.62 + 0.38 * t;
        const raw = [mixShare[s][0] * 1.08, mixShare[s][1] * qc, mixShare[s][2] * qc * (0.8 + 0.2 * t)];
        const rt = sum(raw);
        const split = raw.map((v) => v / rt);
        daySplit.push(split);
        for (let c = 0; c < N_CH; c++) wS.push(level[d] * split[c] * CH_TACOS[c] * noise(0.15));
      }
      const tw = sum(wS);
      for (let d = 0; d < H; d++) {
        const t = d / (H - 1);
        const p = price[s] * (0.94 + 0.06 * t);
        for (let c = 0; c < N_CH; c++) {
          const i = cell(s, c, d);
          const v = level[d] * k * daySplit[d][c];
          sales[i] = v;
          units[i] = v / p;
          spend[i] = (histSpend * wS[d * N_CH + c]) / tw;
        }
      }
    }
  }

  return { sales, units, spend };
}
