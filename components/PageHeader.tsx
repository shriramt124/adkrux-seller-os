"use client";

import type { ReactNode } from "react";
import { useApp } from "@/lib/store.tsx";
import { CATEGORIES } from "@/lib/data/seed.ts";
import { IconChevron, IconDownload, IconFilter } from "./Icons";
import { DateRangePicker } from "./DateRangePicker";

export function CategorySelect() {
  const { category, setCategory } = useApp();
  return (
    <label className="select">
      <IconFilter />
      <select aria-label="Category" value={category ?? ""} onChange={(e) => setCategory(e.target.value || null)}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <IconChevron />
    </label>
  );
}

export function useSubtitle() {
  const { drr, days } = useApp();
  return `${drr ? "Daily run rate" : "Actual totals"} for ${days} ${days === 1 ? "day" : "days"}, in INR`;
}

export function PageHeader({ title, subtitle, onExport, period = true, extra }: {
  title: string; subtitle?: ReactNode; onExport?: () => void; period?: boolean; extra?: ReactNode;
}) {
  const auto = useSubtitle();
  return (
    <div className="page-head">
      <div className="page-head__text">
        <h1>{title}</h1>
        <p>{subtitle ?? auto}</p>
      </div>
      <div className="page-head__controls">
        <CategorySelect />
        {period && <DateRangePicker />}
        {extra}
        {onExport && (
          <button type="button" className="btn btn--primary" onClick={onExport}><IconDownload />Export CSV</button>
        )}
      </div>
    </div>
  );
}
