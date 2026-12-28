"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CUR_START, PRIOR_START } from "./data/dataset.ts";
import { LAST_DAY, dayToISO, isoToDay } from "./dates.ts";
import { PRESETS, fitCompare, type CompareMode, type PresetKey } from "./ranges.ts";
import { usePath } from "./router.tsx";
import { DEFAULT_MAPPING, type Mapping, type Scope } from "./metrics.ts";
import type { MetricKey } from "./format.ts";

export type { CompareMode, PresetKey };

export type DialogState =
  | null
  | { kind: "product"; sku: number }
  | { kind: "planned"; name: string }
  | { kind: "guide" }
  | { kind: "alerts" }
  | { kind: "workspace" }
  | { kind: "mapping"; sku: number };

export interface Period {
  preset: PresetKey;
  start: number;
  end: number;
  /** Equals start when cmpMode is "none". */
  cmpStart: number;
  cmpMode: CompareMode;
}

interface AppState extends Period {
  days: number;
  cmpEnd: number;
  /** False when there is no comparison period; totals for it are then empty. */
  hasCmp: boolean;
  channel: number | null;
  category: string | null;
  drr: boolean;
  metric: MetricKey;
  mapping: Mapping;
  scope: Scope;
  dialog: DialogState;
  /** null = automatic: open on wide screens, closed on phones and small tablets. */
  navOpen: boolean | null;
  setPeriod: (p: Period) => void;
  focusDay: (day: number) => void;
  setChannel: (c: number | null) => void;
  setCategory: (c: string | null) => void;
  setDrr: (v: boolean) => void;
  setMetric: (m: MetricKey) => void;
  saveMapping: (m: Mapping) => void;
  openDialog: (d: DialogState) => void;
  closeDialog: () => void;
  setNavOpen: (v: boolean | null) => void;
}

const Ctx = createContext<AppState | null>(null);
const MAPPING_KEY = "adkrux.sku-mapping.v1";
const DEFAULT_PERIOD: Period = { preset: "last30", start: CUR_START, end: LAST_DAY, cmpStart: PRIOR_START, cmpMode: "previous" };
const PRESET_KEYS = new Set<string>(PRESETS.map((p) => p.key));

/** Reads ?range=last7&cmp=yoy, or ?range=custom&from=2026-12-01&to=2026-12-10&cmp=custom&cmpFrom=2026-11-01. */
function periodFromSearch(search: string): Period | null {
  const q = new URLSearchParams(search);
  const key = q.get("range");
  if (!key) return null;
  let start: number | null = null, end: number | null = null;
  if (key === "custom") {
    start = isoToDay(q.get("from") ?? "");
    end = isoToDay(q.get("to") ?? "");
  } else if (PRESET_KEYS.has(key)) {
    const r = PRESETS.find((p) => p.key === key)!.range;
    if (r) ({ start, end } = r);
  }
  if (start === null || end === null || start < 0 || end > LAST_DAY || start > end) return null;
  const want = (["previous", "yoy", "custom", "none"].includes(q.get("cmp") ?? "") ? q.get("cmp") : "previous") as CompareMode;
  const fit = want === "none" ? { mode: "none" as CompareMode, cmpStart: null } : fitCompare(want, { start, end }, isoToDay(q.get("cmpFrom") ?? ""));
  return { preset: key as PresetKey, start, end, cmpStart: fit.cmpStart ?? start, cmpMode: fit.mode };
}

function periodToSearch(p: Period, current: string): string {
  const q = new URLSearchParams(current);
  for (const k of ["range", "from", "to", "cmp", "cmpFrom"]) q.delete(k);
  q.set("range", p.preset);
  if (p.preset === "custom") { q.set("from", dayToISO(p.start)); q.set("to", dayToISO(p.end)); }
  q.set("cmp", p.cmpMode);
  if (p.cmpMode === "custom") q.set("cmpFrom", dayToISO(p.cmpStart));
  return q.toString();
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [period, setPeriodState] = useState<Period>(DEFAULT_PERIOD);
  const [urlRead, setUrlRead] = useState(false);
  const path = usePath();
  const [channel, setChannel] = useState<number | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [drr, setDrr] = useState(false);
  const [metric, setMetric] = useState<MetricKey>("sales");
  const [mapping, setMapping] = useState<Mapping>(DEFAULT_MAPPING);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [navOpen, setNavOpen] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(MAPPING_KEY);
      if (raw) {
        const m = JSON.parse(raw) as Mapping;
        if (Array.isArray(m) && m.length === 3 && m.every((r) => Array.isArray(r) && r.length === DEFAULT_MAPPING[0].length))
          setMapping(m);
      }
    } catch {
      /* ignore unreadable saved mapping */
    }
    const fromUrl = periodFromSearch(window.location.search);
    if (fromUrl) setPeriodState(fromUrl);
    setUrlRead(true);
  }, []);

  // Keep the chosen period in the address bar, so a refresh or a shared link shows the same dates.
  useEffect(() => {
    if (!urlRead) return;
    const next = periodToSearch(period, window.location.search);
    if (next === window.location.search.replace(/^\?/, "")) return;
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?${next}${window.location.hash}`);
  }, [period, path, urlRead]);

  const saveMapping = useCallback((m: Mapping) => {
    setMapping(m);
    try {
      window.localStorage.setItem(MAPPING_KEY, JSON.stringify(m));
    } catch {
      /* storage unavailable */
    }
  }, []);

  const focusDay = useCallback((day: number) => {
    setPeriodState((p) => {
      const offset = p.start - p.cmpStart;
      const cs = p.cmpMode === "none" ? day - 1 : day - offset;
      return cs >= 0 && cs <= LAST_DAY
        ? { preset: "custom", start: day, end: day, cmpStart: cs, cmpMode: p.cmpMode === "none" ? "previous" : "custom" }
        : { preset: "custom", start: day, end: day, cmpStart: day, cmpMode: "none" };
    });
  }, []);

  const value = useMemo<AppState>(() => {
    const days = period.end - period.start + 1;
    return {
      ...period,
      days,
      cmpEnd: period.cmpMode === "none" ? period.cmpStart - 1 : period.cmpStart + days - 1,
      hasCmp: period.cmpMode !== "none",
      channel,
      category,
      drr,
      metric,
      mapping,
      scope: { channel, category, mapping },
      dialog,
      navOpen,
      setPeriod: setPeriodState,
      focusDay,
      setChannel,
      setCategory,
      setDrr,
      setMetric,
      saveMapping,
      openDialog: setDialog,
      closeDialog: () => setDialog(null),
      setNavOpen,
    };
  }, [period, channel, category, drr, metric, mapping, dialog, navOpen, focusDay, saveMapping]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}
