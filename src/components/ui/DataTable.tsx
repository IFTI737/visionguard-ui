"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface Column {
  header: string;
  className?: string;
  /** Leave this column out of the stacked phone view. */
  hideOnMobile?: boolean;
}

export interface Row {
  key: string;
  cells: React.ReactNode[];
  /** The first cell becomes the link and covers the whole row, so it works with the keyboard and in a new tab. */
  href?: string;
  /** A picture in front of the first cell. */
  lead?: React.ReactNode;
  /** Value matched against the active filter. */
  filter?: string;
}

/** Table on tablet and desktop, stacked rows on phones, so nothing scrolls sideways. */
export function DataTable({
  columns, rows, pageSize = 12, empty, filters, label, note,
}: {
  columns: Column[];
  rows: Row[];
  pageSize?: number;
  empty: React.ReactNode;
  filters?: { label: string; value: string }[];
  label: string;
  note?: string;
}) {
  const [filter, setFilter] = useState("all");
  const [pageIndex, setPageIndex] = useState(0);
  const visible = useMemo(() => (filter === "all" ? rows : rows.filter((r) => r.filter === filter)), [rows, filter]);
  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(pageIndex, pages - 1);
  const slice = visible.slice(current * pageSize, current * pageSize + pageSize);

  const first = (r: Row) => (
    <span className="flex items-center gap-4">
      {r.lead}
      {r.href ? <Link href={r.href} className="min-w-0 text-ink outline-none group-hover:text-brand after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand">{r.cells[0]}</Link> : <span className="min-w-0 text-ink">{r.cells[0]}</span>}
    </span>
  );

  return (
    <div>
      {filters && rows.length > 0 && (
        <div role="group" aria-label={`Filter ${label}`} className="flex gap-5 overflow-x-auto border-b border-line px-4 sm:px-5">
          {[{ label: "All", value: "all" }, ...filters].map((f) => {
            const count = f.value === "all" ? rows.length : rows.filter((r) => r.filter === f.value).length;
            const on = filter === f.value;
            return (
              <button key={f.value} type="button" aria-pressed={on} onClick={() => { setFilter(f.value); setPageIndex(0); }}
                className={`-mb-px h-12 shrink-0 border-b-2 text-sm whitespace-nowrap transition-colors ${on ? "border-ink font-medium text-ink" : "border-transparent text-muted hover:text-ink"}`}>
                {f.label} <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {slice.length === 0 ? empty : (
        <>
          <table className="hidden w-full text-left text-sm md:table">
            <caption className="sr-only">{label}</caption>
            <thead>
              <tr className="text-2xs text-muted">
                {columns.map((c, i) => <th key={i} scope="col" className={`px-5 pt-3.5 pb-2 font-medium ${c.className ?? ""}`}>{c.header || <span className="sr-only">Actions</span>}</th>)}
              </tr>
            </thead>
            <tbody>
              {slice.map((r) => (
                <tr key={r.key} className={`group relative border-t border-line first:border-0 ${r.href ? "hover:bg-pale/50" : ""}`}>
                  {r.cells.map((cell, i) => <td key={i} className={`px-5 py-3 align-middle text-ink-2 ${columns[i]?.className ?? ""}`}>{i === 0 ? first(r) : cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-line md:hidden">
            {slice.map((r) => (
              <li key={r.key} className="group relative px-4 py-4 text-sm">
                {first(r)}
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-2">
                  {r.cells.slice(1).map((cell, i) => (columns[i + 1]?.hideOnMobile || cell === null || cell === "" ? null : <div key={i} className="relative">{cell}</div>))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {(visible.length > pageSize || note) && slice.length > 0 && (
        <div className="flex min-h-14 items-center justify-between gap-4 border-t border-line px-4 py-2 text-sm text-muted sm:px-5">
          <span>{note ?? `${current * pageSize + 1} to ${Math.min((current + 1) * pageSize, visible.length)} of ${visible.length}`}</span>
          {visible.length > pageSize && (
            <span className="flex gap-1">
              <button type="button" aria-label="Previous page" disabled={current === 0} onClick={() => setPageIndex(current - 1)} className="grid size-9 place-items-center rounded-ctl hover:bg-pale disabled:opacity-40"><ChevronLeft className="size-4" /></button>
              <button type="button" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPageIndex(current + 1)} className="grid size-9 place-items-center rounded-ctl hover:bg-pale disabled:opacity-40"><ChevronRight className="size-4" /></button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
