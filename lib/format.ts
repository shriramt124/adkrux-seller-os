const IN = "en-IN";

export function inrFull(n: number): string {
  const v = Math.round(n);
  return (v < 0 ? "−₹" : "₹") + Math.abs(v).toLocaleString(IN);
}

/** ₹8.56 Cr, ₹72.38 L, or the full figure below one lakh. */
export function inrCompact(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  if (a >= 1e7) return `${sign}₹${(a / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `${sign}₹${(a / 1e5).toFixed(2)} L`;
  return sign + inrFull(a);
}

/** Axis ticks: ₹0, ₹10L, ₹1.5Cr */
export function inrAxis(n: number): string {
  if (n === 0) return "₹0";
  if (n >= 1e7) return `₹${trim(n / 1e7)}Cr`;
  if (n >= 1e5) return `₹${trim(n / 1e5)}L`;
  if (n >= 1e3) return `₹${trim(n / 1e3)}K`;
  return `₹${trim(n)}`;
}

function trim(v: number) {
  return Number(v.toFixed(2)).toString();
}

export function num(n: number, maxFrac = 2): string {
  return n.toLocaleString(IN, { maximumFractionDigits: maxFrac });
}

export function units(n: number, drr = false): string {
  return drr ? num(n, 2) : Math.round(n).toLocaleString(IN);
}

export function pct(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return "–";
  return `${n.toFixed(digits)}%`;
}

export function days(n: number): string {
  if (!Number.isFinite(n)) return "No sales";
  return `${n.toFixed(1)} days`;
}

export type MetricKey = "sales" | "units" | "spend" | "tacos";

export function fmtMetric(metric: MetricKey, v: number, opts: { compact?: boolean; drr?: boolean } = {}): string {
  if (metric === "tacos") return pct(v);
  if (metric === "units") return units(v, opts.drr);
  return opts.compact ? inrCompact(v) : inrFull(v);
}
