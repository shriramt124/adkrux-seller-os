"use client";

import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/lib/store.tsx";
import { CHANNELS, SKUS, WORKSPACE } from "@/lib/data/seed.ts";
import { fmtRange } from "@/lib/dates.ts";
import { change, listingId, scopeTotals, skuTotals, stockFor, tacos } from "@/lib/metrics.ts";
import { days as fmtDays, inrFull, pct, units as fmtUnits } from "@/lib/format.ts";
import { useScale, useStockAlerts } from "@/lib/hooks.ts";
import { Delta, Modal } from "./ui";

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
  const { start, end, cmpStart, cmpEnd, scope, days, mapping, drr, hasCmp } = useApp();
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
          <tr><th scope="col">Metric</th><th scope="col" className="num">{fmtRange(start, end, false)}</th><th scope="col" className="num">{hasCmp ? fmtRange(cmpStart, cmpEnd, false) : "No comparison"}</th><th scope="col" className="num">Change</th></tr>
        </thead>
        <tbody>
          {rows.map(([label, a, b, d]) => (
            <tr key={label}><th scope="row">{label}</th><td className="num strong">{a}</td><td className="num muted">{hasCmp ? b : "–"}</td><td className="num">{d}</td></tr>
          ))}
        </tbody>
      </table>
      <p>
        {hasCmp && <>Sales {diff >= 0 ? "rose" : "fell"} by <strong>{inrFull(Math.abs(diff))}</strong>. </>}This ASIN contributed{" "}
        {pct(all.sales > 0 ? (cur.sales / all.sales) * 100 : 0)} of selected sales.
      </p>
      <p className={cover < 7 ? "callout callout--warn" : "callout"}>
        {fmtUnits(st.total)} units in stock, {fmtDays(cover)} of cover at the selected sales pace.
        {cover < 7 ? " Check incoming stock before scaling ads." : ""}
      </p>
    </div>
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
  if (d?.kind === "mapping") { title = `Edit ${SKUS[d.sku].sku}`; body = <MappingBody s={d.sku} />; }
  return <Modal open={!!d} title={title} onClose={closeDialog} wide={wide}>{body}</Modal>;
}
