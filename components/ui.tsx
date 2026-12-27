"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useApp } from "@/lib/store.tsx";
import { IconArrowDown, IconArrowUp, IconChevronLeft, IconChevronRight, IconClose, IconSearch, IconSort } from "./Icons";

/** Change badge. tone decides colour: good change is green, bad is red, neutral grey. */
export function Delta({ value, unit = "%", goodWhen = "up" }: { value: number; unit?: "%" | "pp"; goodWhen?: "up" | "down" | "none" }) {
  const { hasCmp } = useApp();
  if (!hasCmp) return <span className="delta delta--neutral" title="No comparison period chosen">–<span className="sr-only">no comparison</span></span>;
  if (!Number.isFinite(value)) return <span className="delta delta--neutral">New</span>;
  const up = value >= 0;
  const tone = goodWhen === "none" ? "neutral" : (up === (goodWhen === "up") ? "good" : "bad");
  const text = unit === "pp" ? `${Math.abs(value).toFixed(1)} pp` : `${Math.abs(value).toFixed(1)}%`;
  return (
    <span className={`delta delta--${tone}`}>
      {up ? <IconArrowUp /> : <IconArrowDown />}
      <span className="sr-only">{up ? "up" : "down"} </span>
      {text}
    </span>
  );
}

export function Panel({ title, actions, note, children, className = "", flush = false }: {
  title?: ReactNode; actions?: ReactNode; note?: ReactNode; children: ReactNode; className?: string; flush?: boolean;
}) {
  return (
    <section className={`panel ${flush ? "panel--flush" : ""} ${className}`}>
      {(title || actions) && (
        <header className="panel__head">
          {title && <h2 className="panel__title">{title}</h2>}
          {actions && <div className="panel__actions">{actions}</div>}
        </header>
      )}
      {note && <p className="panel__note">{note}</p>}
      {children}
    </section>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search product or ASIN" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="search">
      <IconSearch />
      <input type="search" value={value} placeholder={placeholder} aria-label={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export interface Column<T> {
  key: string;
  label: ReactNode;
  align?: "left" | "right";
  sortValue?: (row: T) => number | string;
  render: (row: T) => ReactNode;
  cellClass?: (row: T) => string | undefined;
  csv?: (row: T) => string | number;
}

export interface ColumnGroup {
  label: string;
  span: number;
}

export function DataTable<T>({
  columns, rows, rowKey, defaultSort, pageSize, onRowClick, rowLabel, footer, groups, emptyText = "No products match these filters.",
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  defaultSort?: { key: string; dir: "asc" | "desc" };
  pageSize?: number;
  onRowClick?: (row: T) => void;
  rowLabel?: (row: T) => string;
  footer?: ReactNode;
  groups?: ColumnGroup[];
  emptyText?: string;
}) {
  const [sort, setSort] = useState(defaultSort ?? null);
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return rows;
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = col.sortValue!(a);
      const vb = col.sortValue!(b);
      if (typeof va === "number" && typeof vb === "number") {
        const na = Number.isFinite(va) ? va : Infinity;
        const nb = Number.isFinite(vb) ? vb : Infinity;
        return (na - nb) * dir;
      }
      return String(va).localeCompare(String(vb), "en-IN", { numeric: true }) * dir;
    });
  }, [rows, columns, sort]);

  const pages = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const p = Math.min(page, pages - 1);
  const shown = pageSize ? sorted.slice(p * pageSize, p * pageSize + pageSize) : sorted;

  useEffect(() => setPage(0), [rows.length]);

  const toggle = (key: string) => {
    const col = columns.find((c) => c.key === key);
    if (!col?.sortValue) return;
    setSort((s) => (s && s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: col.align === "right" ? "desc" : "asc" }));
  };

  return (
    <div className="table-wrap">
      <div className="table-scroll">
        <table className="table">
          <thead>
            {groups && (
              <tr className="table__groups">
                {groups.map((g, i) => (
                  <th key={i} colSpan={g.span} scope="colgroup" className={i > 0 ? "table__group" : ""}>{g.label}</th>
                ))}
              </tr>
            )}
            <tr>
              {columns.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th key={c.key} scope="col" className={c.align === "right" ? "num" : ""}
                    aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined}>
                    {c.sortValue ? (
                      <button type="button" className={`th-sort ${active ? "is-active" : ""}`} onClick={() => toggle(c.key)}>
                        {c.label}
                        <span className="th-sort__icon">{active ? (sort!.dir === "asc" ? "↑" : "↓") : <IconSort />}</span>
                      </button>
                    ) : c.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr><td className="table__empty" colSpan={columns.length}>{emptyText}</td></tr>
            )}
            {shown.map((r) => (
              <tr key={rowKey(r)} className={onRowClick ? "is-clickable" : ""}
                onClick={onRowClick ? () => onRowClick(r) : undefined}>
                {columns.map((c, i) => (
                  <td key={c.key} className={`${c.align === "right" ? "num" : ""} ${c.cellClass?.(r) ?? ""}`}>
                    {i === 0 && onRowClick ? (
                      <button type="button" className="row-link" aria-label={rowLabel?.(r)}
                        onClick={(e) => { e.stopPropagation(); onRowClick(r); }}>
                        {c.render(r)}
                      </button>
                    ) : c.render(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table__foot">
        {pageSize ? (
          <>
            <span>{sorted.length === 0 ? "0 rows" : `${p * pageSize + 1}–${Math.min(sorted.length, (p + 1) * pageSize)} of ${sorted.length} rows`}</span>
            <div className="pager">
              <button type="button" className="icon-btn icon-btn--sm" aria-label="Previous page" disabled={p === 0} onClick={() => setPage(p - 1)}><IconChevronLeft /></button>
              <button type="button" className="icon-btn icon-btn--sm" aria-label="Next page" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}><IconChevronRight /></button>
            </div>
          </>
        ) : (
          <span>{footer ?? `${sorted.length} ${sorted.length === 1 ? "row" : "rows"}`}</span>
        )}
      </div>
    </div>
  );
}

export function Modal({ open, title, onClose, children, wide = false }: { open: boolean; title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>(".modal__body")?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`modal ${wide ? "modal--wide" : ""}`} onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {open && (
        <div className="modal__body" tabIndex={-1}>
          <header className="modal__head">
            <h2>{title}</h2>
            <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><IconClose /></button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const blob = new Blob(["\ufeff" + rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function tableCsv<T>(columns: Column<T>[], rows: T[]): (string | number)[][] {
  const head = columns.map((c) => (typeof c.label === "string" ? c.label : c.key));
  return [head, ...rows.map((r) => columns.map((c) => (c.csv ? c.csv(r) : c.sortValue ? c.sortValue(r) : "")))];
}

const CMP_KEYS = new Set(["prior", "pdate", "psales", "change"]);
/** Drops the prior-period columns when no comparison period is chosen. */
export function useCmpColumns<T>(cols: Column<T>[]): Column<T>[] {
  const { hasCmp } = useApp();
  return useMemo(() => (hasCmp ? cols : cols.filter((c) => !CMP_KEYS.has(c.key))), [cols, hasCmp]);
}
