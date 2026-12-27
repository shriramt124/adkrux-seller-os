// Date range presets and comparison periods for the global date picker.
// The demo treats 26 Dec 2026 as today; data runs up to yesterday (25 Dec 2026).
import { DAY0_UTC, LAST_DAY, dayToDate } from "./dates.ts";

const DAY_MS = 86_400_000;
export const TODAY = LAST_DAY + 1;

export type PresetKey =
  | "all" | "today" | "yesterday" | "thisweek" | "lastweek" | "last7" | "last14" | "last30" | "last90"
  | "mtd" | "lastmonth" | "last12m" | "ytd" | "lastyear" | "qtd" | "lastquarter" | "custom";

export type CompareMode = "previous" | "yoy" | "custom" | "none";

export interface Range { start: number; end: number }

const dayOf = (y: number, m: number, d: number) => Math.round((Date.UTC(y, m, d) - DAY0_UTC) / DAY_MS);

function raw(key: Exclude<PresetKey, "custom">): Range {
  const t = dayToDate(TODAY);
  const y = t.getUTCFullYear(), m = t.getUTCMonth(), d = t.getUTCDate();
  const monday = TODAY - ((t.getUTCDay() + 6) % 7);
  const q = Math.floor(m / 3) * 3;
  switch (key) {
    case "all": return { start: 0, end: LAST_DAY };
    case "today": return { start: TODAY, end: TODAY };
    case "yesterday": return { start: TODAY - 1, end: TODAY - 1 };
    case "thisweek": return { start: monday, end: TODAY - 1 };
    case "lastweek": return { start: monday - 7, end: monday - 1 };
    case "last7": return { start: TODAY - 7, end: TODAY - 1 };
    case "last14": return { start: TODAY - 14, end: TODAY - 1 };
    case "last30": return { start: TODAY - 30, end: TODAY - 1 };
    case "last90": return { start: TODAY - 90, end: TODAY - 1 };
    case "mtd": return { start: dayOf(y, m, 1), end: TODAY - 1 };
    case "lastmonth": return { start: dayOf(y, m - 1, 1), end: dayOf(y, m, 1) - 1 };
    case "last12m": return { start: dayOf(y - 1, m, d), end: TODAY - 1 };
    case "ytd": return { start: dayOf(y, 0, 1), end: TODAY - 1 };
    case "lastyear": return { start: dayOf(y - 1, 0, 1), end: dayOf(y, 0, 1) - 1 };
    case "qtd": return { start: dayOf(y, q, 1), end: TODAY - 1 };
    case "lastquarter": return { start: dayOf(y, q - 3, 1), end: dayOf(y, q, 1) - 1 };
  }
}

export interface Preset { key: Exclude<PresetKey, "custom">; label: string; range: Range | null; note?: string }

export const PRESETS: Preset[] = (
  [
    ["all", "All time"], ["today", "Today"], ["yesterday", "Yesterday"], ["thisweek", "This week"], ["lastweek", "Last week"],
    ["last7", "Last 7 days"], ["last14", "Last 14 days"], ["last30", "Last 30 days"], ["last90", "Last 90 days"],
    ["mtd", "Month to date"], ["lastmonth", "Last month"], ["last12m", "Last 12 months"], ["ytd", "Year to date"],
    ["lastyear", "Last year"], ["qtd", "Quarter to date"], ["lastquarter", "Last quarter"],
  ] as const
).map(([key, label]) => {
  const r = raw(key);
  const start = Math.max(0, r.start);
  const end = Math.min(LAST_DAY, r.end);
  if (key === "today") return { key, label, range: null, note: "Today's figures arrive tomorrow morning" };
  return { key, label, range: start <= end ? { start, end } : null, note: start <= end ? undefined : "No data for this period yet" };
});

export const presetLabel = (key: PresetKey) => (key === "custom" ? "Custom" : PRESETS.find((p) => p.key === key)!.label);

/** Start of the comparison period, or null when the data does not reach back that far. */
export function compareStart(mode: CompareMode, r: Range, customStart?: number | null): number | null {
  const n = r.end - r.start + 1;
  let cs: number | null;
  if (mode === "none") return null;
  if (mode === "previous") cs = r.start - n;
  else if (mode === "yoy") {
    const a = dayToDate(r.start);
    cs = dayOf(a.getUTCFullYear() - 1, a.getUTCMonth(), a.getUTCDate());
  } else cs = customStart ?? null;
  if (cs === null || cs < 0 || cs + n - 1 > LAST_DAY) return null;
  return cs;
}

/** The best available comparison for a range: the one asked for, else the previous period, else last year, else none. */
export function fitCompare(want: CompareMode, r: Range, customStart?: number | null): { mode: CompareMode; cmpStart: number | null } {
  for (const m of [want, "previous", "yoy"] as CompareMode[]) {
    const cs = compareStart(m, r, customStart);
    if (cs !== null) return { mode: m, cmpStart: cs };
  }
  return { mode: "none", cmpStart: null };
}

export const COMPARE_LABEL: Record<CompareMode, string> = {
  previous: "Previous period",
  yoy: "Same period last year",
  custom: "Custom start date",
  none: "No comparison",
};
