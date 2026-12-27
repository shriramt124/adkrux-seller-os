"use client";

import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { CHANNELS, SKUS, WORKSPACE } from "@/lib/data/seed.ts";
import { dayToISO, fmtDay, fmtRange, isoToDay, LAST_DAY } from "@/lib/dates.ts";
import { change, listingId, scopeTotals, skuTotals, stockFor, tacos } from "@/lib/metrics.ts";
import { days as fmtDays, inrFull, pct, units as fmtUnits } from "@/lib/format.ts";
import { useScale, useStockAlerts } from "@/lib/hooks.ts";
import { Delta, Modal } from "./ui";
import type { CompareMode } from "@/lib/store.tsx";

function GuideBody() {
  return (
    <div className="prose">
      <p><strong>Total sales</strong> includes organic and ad-attributed sales in INR. Returns and fees are excluded from this demo.</p>
      <p><strong>Units sold</strong> counts individual items sold.</p>
      <p><strong>Ad spend</strong> is the advertising cost for the selected period.</p>
      <p><strong>TACoS</strong> equals total ad spend divided by total sales. Changes are shown in percentage points (pp).</p>
      <p><strong>Stock cover</strong> divides the latest on-hand inventory by daily average units sold. Alerts flag less than seven days of cover.</p>
      <p>DRR divides sales, units and spend by calendar days in each period. Stock, ranks and ratios stay unchanged. Each metric card changes the chart. Weekly totals use successive seven-day blocks, with a shorter final block when needed. L means lakh and Cr means crore.</p>
    </div>
  );
}

function AlertsBody() {
  const alerts = useStockAlerts();
  const { openDialog } = useApp();
  if (alerts.length === 0)
    return <p className="muted">Every product has at least seven days of stock at the selected sales pace.</p>;
  return (
    <>
      <p className="muted">Products with less than seven days of stock at the selected sales pace.</p>
      <ul className="alert-list">
        {alerts.map((a) => (
          <li key={a.sku}>
            <button type="button" className="link-strong" onClick={() => openDialog({ kind: "product", sku: a.s })}>{a.name}</button>
            <span>{fmtUnits(a.stock)} units, {fmtDays(a.cover)} left</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function ProductBody({ s }: { s: number }) {
  const { start, end, cmpStart, cmpEnd, scope, days, mapping, drr } = useApp();
  const scale = useScale();
  const k = SKUS[s];
  const cur = skuTotals(s, start, end, scope);
  const prior = skuTotals(s, cmpStart, cmpEnd, scope);
  const all = scopeTotals(start, end, { ...scope, category: null });
  const c = scale(cur);
  const p = scale(prior);
  const st = stockFor(s, scope);
  const cover = cur.units > 0 ? st.total / (cur.units / days) : Infinity;
  const diff = cur.sales - prior.sales;
  const rows: [string, string, string, React.ReactNode][] = [
    ["Total sales", inrFull(c.sales), inrFull(p.sales), <Delta key="s" value={change(cur.sales, prior.sales)} />],
    ["Units sold", fmtUnits(c.units, drr), fmtUnits(p.units, drr), <Delta key="u" value={change(cur.units, prior.units)} />],
    ["Ad spend", inrFull(c.spend), inrFull(p.spend), <Delta key="a" value={change(cur.spend, prior.spend)} goodWhen="none" />],
    ["TACoS", pct(tacos(cur)), pct(tacos(prior)), <Delta key="t" value={tacos(cur) - tacos(prior)} unit="pp" goodWhen="down" />],
  ];
  return (
    <div className="product-detail">
      <p className="product-detail__ids">
        <span>{k.sku}, {k.category}</span>
        <span>{CHANNELS.map((ch, i) => `${ch} ${listingId(s, i, mapping)}`).join("   ")}</span>
      </p>
      <table className="compare">
        <thead>
          <tr><th scope="col">Metric</th><th scope="col" className="num">{fmtRange(start, end, false)}</th><th scope="col" className="num">{fmtRange(cmpStart, cmpEnd, false)}</th><th scope="col" className="num">Change</th></tr>
        </thead>
        <tbody>
          {rows.map(([label, a, b, d]) => (
            <tr key={label}><th scope="row">{label}</th><td className="num strong">{a}</td><td className="num muted">{b}</td><td className="num">{d}</td></tr>
          ))}
        </tbody>
      </table>
      <p>
        Sales {diff >= 0 ? "rose" : "fell"} by <strong>{inrFull(Math.abs(diff))}</strong>. This ASIN contributed{" "}
        {pct(all.sales > 0 ? (cur.sales / all.sales) * 100 : 0)} of selected sales.
      </p>
      <p className={cover < 7 ? "callout callout--warn" : "callout"}>
        {fmtUnits(st.total)} units in stock, {fmtDays(cover)} of cover at the selected sales pace.
        {cover < 7 ? " Check incoming stock before scaling ads." : ""}
      </p>
    </div>
  );
}

function DatesBody() {
  const { start, end, cmpStart, cmpMode, setPeriod, closeDialog } = useApp();
  const [from, setFrom] = useState(dayToISO(start));
  const [to, setTo] = useState(dayToISO(end));
  const [mode, setMode] = useState<CompareMode>(cmpMode);
  const [cmpFrom, setCmpFrom] = useState(dayToISO(cmpStart));
  const [error, setError] = useState("");

  const a = isoToDay(from);
  const b = isoToDay(to);
  const n = a !== null && b !== null ? b - a + 1 : 0;
  const cs = mode === "previous" && a !== null ? a - n : mode === "yoy" && a !== null ? a - 364 : isoToDay(cmpFrom);
  const ce = cs !== null ? cs + n - 1 : null;

  const preset = (len: number) => {
    const last = b ?? LAST_DAY;
    setFrom(dayToISO(Math.max(0, last - len + 1)));
    setTo(dayToISO(last));
    setMode("previous");
    setError("");
  };

  const apply = () => {
    if (a === null || b === null) return setError("Enter a start date and an end date.");
    if (n < 1) return setError("The end date has to be on or after the start date.");
    if (n > 90) return setError("Choose a period of 90 days or fewer.");
    if (a < 0 || b > LAST_DAY) return setError(`Pick dates between ${fmtDay(0)} and ${fmtDay(LAST_DAY)}.`);
    if (cs === null || cs < 0 || ce === null) return setError(`The comparison period starts before ${fmtDay(0)}. Pick a later start date or another comparison.`);
    if (ce > LAST_DAY) return setError(`The comparison period runs past ${fmtDay(LAST_DAY)}. Pick an earlier comparison start.`);
    setPeriod({ start: a, end: b, cmpStart: cs, cmpMode: mode });
    closeDialog();
  };

  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); apply(); }}>
      <div className="presets" role="group" aria-label="Quick periods">
        {[7, 14, 30, 90].map((d) => (
          <button key={d} type="button" className={`chip ${n === d && b === LAST_DAY && mode === "previous" ? "is-on" : ""}`} onClick={() => preset(d)}>{d} days</button>
        ))}
      </div>
      <div className="form__row">
        <label className="field"><span>Start date</span><input type="date" value={from} min={dayToISO(0)} max={dayToISO(LAST_DAY)} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="field"><span>End date</span><input type="date" value={to} min={dayToISO(0)} max={dayToISO(LAST_DAY)} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      <label className="field">
        <span>Compare with</span>
        <select value={mode} onChange={(e) => { const m = e.target.value as CompareMode; setMode(m); if (m === "custom" && cs !== null) setCmpFrom(dayToISO(cs)); }}>
          <option value="previous">Previous period</option>
          <option value="yoy">52 weeks earlier</option>
          <option value="custom">Custom start date</option>
        </select>
      </label>
      <div className="form__row">
        <label className="field"><span>Compare from</span>
          <input type="date" value={cs !== null && cs >= 0 ? dayToISO(cs) : cmpFrom} disabled={mode !== "custom"} min={dayToISO(0)} max={dayToISO(LAST_DAY)} onChange={(e) => setCmpFrom(e.target.value)} />
        </label>
        <label className="field"><span>Compare to</span>
          <input type="date" value={ce !== null && ce >= 0 ? dayToISO(ce) : ""} disabled readOnly />
        </label>
      </div>
      <p className="hint">Choose 1 to 90 days. Both periods use the same number of days. Demo history covers {fmtDay(0)} to {fmtDay(LAST_DAY)}.</p>
      <p className="form__error" role="alert">{error}</p>
      <button type="submit" className="btn btn--primary btn--block">Apply dates</button>
    </form>
  );
}

function MappingBody({ s }: { s: number }) {
  const { mapping, saveMapping, closeDialog } = useApp();
  const [draft, setDraft] = useState(() => mapping.map((r) => [...r]));
  useEffect(() => setDraft(mapping.map((r) => [...r])), [mapping]);
  const changed = useMemo(() => draft.some((r, c) => r[s] !== mapping[c][s]), [draft, mapping, s]);

  const pick = (c: number, listing: number) => {
    setDraft((d) => {
      const next = d.map((r) => [...r]);
      const owner = next[c].indexOf(listing);
      const old = next[c][s];
      next[c][s] = listing;
      if (owner >= 0 && owner !== s) next[c][owner] = old;
      return next;
    });
  };

  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); saveMapping(draft); closeDialog(); }}>
      <p className="muted">{SKUS[s].name}</p>
      {CHANNELS.map((ch, c) => (
        <label className="field" key={ch}>
          <span>{ch}</span>
          <select value={draft[c][s]} onChange={(e) => pick(c, Number(e.target.value))}>
            {SKUS.map((_, l) => {
              const owner = mapping[c].indexOf(l);
              return <option key={l} value={l}>{SKUS[l].ids[c]}, now on {SKUS[owner].sku}</option>;
            })}
          </select>
        </label>
      ))}
      <p className="hint">Picking another listing swaps the two IDs across all demo dates. The mapping is saved on this device.</p>
      <button type="submit" className="btn btn--primary btn--block" disabled={!changed}>Save mapping</button>
    </form>
  );
}

export function Dialogs() {
  const { dialog, closeDialog } = useApp();
  const d = dialog;
  let title = "";
  let body: React.ReactNode = null;
  let wide = false;
  if (d?.kind === "guide") { title = "Metric guide"; body = <GuideBody />; }
  if (d?.kind === "alerts") { title = "Stock alerts"; body = <AlertsBody />; }
  if (d?.kind === "workspace") {
    title = WORKSPACE.owner;
    body = (
      <div className="prose">
        <p className="muted">{WORKSPACE.company}</p>
        <h3>{WORKSPACE.brand}, {WORKSPACE.country}</h3>
        <p>This private demo uses simulated sales, advertising and inventory data. No seller account is connected.</p>
      </div>
    );
  }
  if (d?.kind === "planned") {
    title = d.name;
    body = (
      <div className="prose">
        <p>{d.name} is part of the planned tools for this workspace.</p>
        <p className="muted">It isn&rsquo;t available in this prototype yet.</p>
      </div>
    );
  }
  if (d?.kind === "product") { title = SKUS[d.sku].name; body = <ProductBody s={d.sku} />; wide = true; }
  if (d?.kind === "dates") { title = "Compare sales periods"; body = <DatesBody />; }
  if (d?.kind === "mapping") { title = `Edit ${SKUS[d.sku].sku}`; body = <MappingBody s={d.sku} />; }
  return <Modal open={!!d} title={title} onClose={closeDialog} wide={wide}>{body}</Modal>;
}
