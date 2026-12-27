"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CUR_START, PRIOR_START } from "./data/dataset.ts";
import { LAST_DAY } from "./dates.ts";
import { DEFAULT_MAPPING, type Mapping, type Scope } from "./metrics.ts";
import type { MetricKey } from "./format.ts";

export type CompareMode = "previous" | "yoy" | "custom";

export type DialogState =
  | null
  | { kind: "product"; sku: number }
  | { kind: "planned"; name: string }
  | { kind: "guide" }
  | { kind: "alerts" }
  | { kind: "workspace" }
  | { kind: "dates" }
  | { kind: "mapping"; sku: number };

interface Period {
  start: number;
  end: number;
  cmpStart: number;
  cmpMode: CompareMode;
}

interface AppState extends Period {
  days: number;
  cmpEnd: number;
  channel: number | null;
  category: string | null;
  drr: boolean;
  metric: MetricKey;
  mapping: Mapping;
  scope: Scope;
  dialog: DialogState;
  navOpen: boolean;
  setPeriod: (p: Period) => void;
  focusDay: (day: number) => void;
  setChannel: (c: number | null) => void;
  setCategory: (c: string | null) => void;
  setDrr: (v: boolean) => void;
  setMetric: (m: MetricKey) => void;
  saveMapping: (m: Mapping) => void;
  openDialog: (d: DialogState) => void;
  closeDialog: () => void;
  setNavOpen: (v: boolean) => void;
}

const Ctx = createContext<AppState | null>(null);
const MAPPING_KEY = "adkrux.sku-mapping.v1";

export function AppProvider({ children }: { children: ReactNode }) {
  const [period, setPeriodState] = useState<Period>({
    start: CUR_START,
    end: LAST_DAY,
    cmpStart: PRIOR_START,
    cmpMode: "previous",
  });
  const [channel, setChannel] = useState<number | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [drr, setDrr] = useState(false);
  const [metric, setMetric] = useState<MetricKey>("sales");
  const [mapping, setMapping] = useState<Mapping>(DEFAULT_MAPPING);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [navOpen, setNavOpen] = useState(true);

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
    if (window.matchMedia("(max-width: 900px)").matches) setNavOpen(false);
  }, []);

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
      return { start: day, end: day, cmpStart: Math.max(0, day - offset), cmpMode: "custom" };
    });
  }, []);

  const value = useMemo<AppState>(() => {
    const days = period.end - period.start + 1;
    return {
      ...period,
      days,
      cmpEnd: period.cmpStart + days - 1,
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
