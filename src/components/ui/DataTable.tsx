"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface Column {
  header: string;
  className?: string;
  /** Hide this column in the stacked mobile view (it is still shown on tablet and desktop). */
  hideOnMobile?: boolean;
}

export interface Row {
  key: string;
  cells: React.ReactNode[];
  href?: string;
  /** Value matched against the active filter chip. */
  filter?: string;
}

/**
 * Table on tablet and desktop, stacked cards on phones, so nothing scrolls sideways.
 * Paging is done in memory for the dummy data; the backend pages with limit/offset.
 */
export function DataTable({
  columns, rows, pageSize = 10, empty, filters, label,
}: {
  columns: Column[];
  rows: Row[];
  pageSize?: number;
  empty?: React.ReactNode;
  filters?: { label: string; value: string }[];
  label: string;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("all");
  const [pageIndex, setPageIndex] = useState(0);

  const visible = useMemo(() => (filter === "all" ? rows : rows.filter((r) => r.filter === filter)), [rows, filter]);
  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(pageIndex, pages - 1);
  const slice = visible.slice(current * pageSize, current * pageSize + pageSize);

  return (
    <div>
      {filters && (
        <div role="group" aria-label={`Filter ${label}`} className="flex flex-wrap gap-1.5 border-b border-line px-4 py-3 sm:px-5">
          {[{ label: "All", value: "all" }, ...filters].map((f) => {
            const count = f.value === "all" ? rows.length : rows.filter((r) => r.filter === f.value).length;
            const on = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={on}
                onClick={() => { setFilter(f.value); setPageIndex(0); }}
                className={`h-8 rounded-ctl px-3 text-sm transition-colors ${on ? "bg-ink text-white" : "text-ink-2 hover:bg-pale"}`}
              >
                {f.label} <span className={on ? "text-white/70" : "text-muted"}>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {slice.length === 0 ? (
        empty
      ) : (
        <>
          {/* Tablet and desktop */}
          <table className="hidden w-full text-left text-sm md:table">
            <caption className="sr-only">{label}</caption>
            <thead>
              <tr className="border-b border-line text-2xs text-muted">
                {columns.map((c) => (
                  <th key={c.header} scope="col" className={`px-5 py-2.5 font-medium ${c.className ?? ""}`}>{c.header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slice.map((r) => (
                <tr
                  key={r.key}
                  onClick={r.href ? () => router.push(r.href!) : undefined}
                  className={`border-b border-line last:border-0 ${r.href ? "cursor-pointer hover:bg-pale/70" : ""}`}
                >
                  {r.cells.map((cell, i) => (
                    <td key={i} className={`px-5 py-3 align-middle ${columns[i]?.className ?? ""}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Phones */}
          <ul className="divide-y divide-line md:hidden">
            {slice.map((r) => (
              <li
                key={r.key}
                onClick={r.href ? () => router.push(r.href!) : undefined}
                className={`px-4 py-3.5 ${r.href ? "cursor-pointer active:bg-pale" : ""}`}
              >
                <div className="text-sm">{r.cells[0]}</div>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {r.cells.slice(1).map((cell, i) =>
                    columns[i + 1]?.hideOnMobile ? null : (
                      <div key={i} className="min-w-0">
                        <dt className="text-2xs text-muted">{columns[i + 1]?.header}</dt>
                        <dd className="truncate text-sm text-ink">{cell}</dd>
                      </div>
                    ),
                  )}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}

      {visible.length > pageSize && (
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-sm text-muted sm:px-5">
          <span>
            {current * pageSize + 1}–{Math.min((current + 1) * pageSize, visible.length)} of {visible.length}
          </span>
          <div className="flex gap-1">
            <button type="button" aria-label="Previous page" disabled={current === 0}
              onClick={() => setPageIndex(current - 1)}
              className="grid size-9 place-items-center rounded-ctl hover:bg-pale disabled:opacity-40">
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" aria-label="Next page" disabled={current >= pages - 1}
              onClick={() => setPageIndex(current + 1)}
              className="grid size-9 place-items-center rounded-ctl hover:bg-pale disabled:opacity-40">
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
