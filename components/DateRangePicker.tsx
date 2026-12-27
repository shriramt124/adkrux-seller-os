"use client";

// One date range control for every screen: presets, a calendar for custom ranges, and what to compare with.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { LAST_DAY, dayToDate, dayToISO, fmtDay, fmtRange, isoToDay } from "@/lib/dates.ts";
import { COMPARE_LABEL, PRESETS, compareStart, fitCompare, presetLabel, type CompareMode, type PresetKey, type Range } from "@/lib/ranges.ts";
import { IconCalendar, IconChevron, IconChevronLeft, IconChevronRight } from "./Icons";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const DAY_MS = 86_400_000;

function monthKey(day: number) {
  const d = dayToDate(day);
  return d.getUTCFullYear() * 12 + d.getUTCMonth();
}

function Calendar({ range, pending, onPick }: { range: Range; pending: number | null; onPick: (day: number) => void }) {
  const [month, setMonth] = useState(() => monthKey(range.end));
  const [hover, setHover] = useState<number | null>(null);
  const minMonth = monthKey(0), maxMonth = monthKey(LAST_DAY);
  useEffect(() => setMonth(monthKey(pending ?? range.end)), [range.end, pending]);

  const y = Math.floor(month / 12), m = month % 12;
  const firstDay = Math.round((Date.UTC(y, m, 1) - dayToDate(0).getTime()) / DAY_MS);
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  const len = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: len }, (_, i) => firstDay + i)];

  const lo = pending !== null ? Math.min(pending, hover ?? pending) : range.start;
  const hi = pending !== null ? Math.max(pending, hover ?? pending) : range.end;

  return (
    <div className="cal">
      <div className="cal__head">
        <button type="button" className="icon-btn icon-btn--sm" aria-label="Previous month" disabled={month <= minMonth} onClick={() => setMonth(month - 1)}><IconChevronLeft /></button>
        <strong aria-live="polite">{MONTHS[m]} {y}</strong>
        <button type="button" className="icon-btn icon-btn--sm" aria-label="Next month" disabled={month >= maxMonth} onClick={() => setMonth(month + 1)}><IconChevronRight /></button>
      </div>
      <div className="cal__grid" role="grid" onPointerLeave={() => setHover(null)}>
        {WEEKDAYS.map((w) => <span key={w} className="cal__dow" aria-hidden="true">{w}</span>)}
        {cells.map((day, i) => {
          if (day === null) return <span key={`e${i}`} />;
          const out = day < 0 || day > LAST_DAY;
          const inRange = day >= lo && day <= hi;
          const edge = day === lo || day === hi;
          return (
            <button key={day} type="button" disabled={out}
              className={`cal__day ${inRange ? "is-in" : ""} ${edge ? "is-edge" : ""} ${day === lo ? "is-start" : ""} ${day === hi ? "is-end" : ""}`}
              aria-pressed={inRange} aria-label={fmtDay(day)}
              onPointerEnter={() => setHover(day)} onClick={() => onPick(day)}>
              {dayToDate(day).getUTCDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DateRangePicker() {
  const app = useApp();
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<PresetKey>(app.preset);
  const [range, setRange] = useState<Range>({ start: app.start, end: app.end });
  const [pending, setPending] = useState<number | null>(null);
  const [mode, setMode] = useState<CompareMode>(app.cmpMode);
  const [customCmp, setCustomCmp] = useState<number>(app.cmpStart);
  const wrap = useRef<HTMLDivElement>(null);
  const panelId = useId();

  // Start each opening from what is applied now.
  useEffect(() => {
    if (!open) return;
    setPreset(app.preset);
    setRange({ start: app.start, end: app.end });
    setPending(null);
    setMode(app.cmpMode);
    setCustomCmp(app.cmpStart);
  }, [open, app.preset, app.start, app.end, app.cmpMode, app.cmpStart]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => wrap.current?.querySelector<HTMLButtonElement>(".ranges__item.is-on")?.focus(), 0);
    return () => { window.clearTimeout(t); document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const n = range.end - range.start + 1;
  const options = useMemo(() => (["previous", "yoy", "custom", "none"] as CompareMode[]).map((m) => {
    const cs = m === "none" ? null : compareStart(m, range, m === "custom" ? customCmp : undefined);
    return { mode: m, cs, ok: m === "none" || cs !== null };
  }), [range, customCmp]);
  // If the chosen comparison does not fit the new range, fall back to one that does.
  const effective = options.find((o) => o.mode === mode && o.ok) ? mode : fitCompare(mode === "none" ? "previous" : mode, range).mode;
  const cmp = options.find((o) => o.mode === effective)!;

  const pickPreset = (key: PresetKey, r: Range) => { setPreset(key); setRange(r); setPending(null); };
  const pickDay = (day: number) => {
    if (pending === null) { setPending(day); setPreset("custom"); setRange({ start: day, end: day }); return; }
    setRange({ start: Math.min(pending, day), end: Math.max(pending, day) });
    setPending(null);
  };
  const apply = () => {
    const cs = effective === "none" ? range.start : (effective === "custom" ? customCmp : cmp.cs!);
    app.setPeriod({ preset, start: range.start, end: range.end, cmpStart: cs, cmpMode: effective });
    setOpen(false);
  };

  const label = `${presetLabel(app.preset)}, ${fmtRange(app.start, app.end)}`;
  const sub = app.hasCmp ? `vs ${fmtRange(app.cmpStart, app.cmpEnd)}` : "No comparison";

  return (
    <div className="range" ref={wrap}>
      <button type="button" className="range__btn" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}
        aria-label={`Date range: ${label}, ${sub}. Change dates`}>
        <IconCalendar />
        <span className="range__text"><span className="range__main">{label}</span><span className="range__sub">{sub}</span></span>
        <IconChevron className={open ? "is-up" : ""} />
      </button>
      {open && (
        <div className="range__panel" id={panelId} role="dialog" aria-label="Choose dates">
          <ul className="ranges" aria-label="Date range presets">
            {PRESETS.map((p) => (
              <li key={p.key}>
                <button type="button" className={`ranges__item ${preset === p.key ? "is-on" : ""}`} disabled={!p.range}
                  title={p.note} aria-pressed={preset === p.key} onClick={() => p.range && pickPreset(p.key, p.range)}>
                  <span>{p.label}</span>
                  {!p.range && <small>{p.key === "today" ? "Tomorrow" : "No data"}</small>}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className={`ranges__item ${preset === "custom" ? "is-on" : ""}`} aria-pressed={preset === "custom"}
                onClick={() => { setPreset("custom"); setPending(null); }}>
                <span>Custom</span><small>Pick on the calendar</small>
              </button>
            </li>
          </ul>
          <div className="range__side">
            <div className="range__summary">
              <span className="range__label">{presetLabel(preset)}</span>
              <strong>{fmtRange(range.start, range.end)}</strong>
              <span className="range__days">{n} {n === 1 ? "day" : "days"}</span>
            </div>
            <Calendar range={range} pending={pending} onPick={pickDay} />
            <p className="hint">{pending !== null ? "Now pick the last day." : "Pick a first day, then a last day, for a custom range."}</p>
            <fieldset className="cmp">
              <legend>Compare to</legend>
              {options.map((o) => (
                <label key={o.mode} className={`cmp__opt ${!o.ok ? "is-off" : ""}`}>
                  <input type="radio" name={`${panelId}-cmp`} value={o.mode} checked={effective === o.mode}
                    disabled={!o.ok && o.mode !== "custom"} onChange={() => setMode(o.mode)} />
                  <span className="cmp__name">{COMPARE_LABEL[o.mode]}</span>
                  <span className="cmp__dates">
                    {o.mode === "none" ? "Show this range alone"
                      : o.cs !== null ? fmtRange(o.cs, o.cs + n - 1)
                      : o.mode === "custom" ? "Pick a start date" : "Data does not go back that far"}
                  </span>
                </label>
              ))}
              {mode === "custom" && (
                <label className="field cmp__custom">
                  <span>Compare from</span>
                  <input type="date" value={dayToISO(customCmp)} min={dayToISO(0)} max={dayToISO(Math.max(0, LAST_DAY - n + 1))}
                    onChange={(e) => { const d = isoToDay(e.target.value); if (d !== null) setCustomCmp(d); }} />
                </label>
              )}
            </fieldset>
            <div className="range__foot">
              <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>Cancel</button>
              <button type="button" className="btn btn--primary" disabled={pending !== null} onClick={apply}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
