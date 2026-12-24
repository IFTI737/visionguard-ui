"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

interface Hit { kind: string; label: string; sub: string; href: string }

export function SiteSearch({ index }: { index: Hit[] }) {
  const [q, setQ] = useState(useSearchParams().get("q") ?? "");
  const hits = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? index.filter((h) => `${h.label} ${h.sub}`.toLowerCase().includes(n)) : [];
  }, [q, index]);
  return (
    <div className="max-w-3xl">
      <label className="relative block">
        <span className="sr-only">Search this site</span>
        <Search className="absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="A camera, a person, or words from an incident"
          className="h-12 w-full rounded-panel border border-line-strong bg-paper pr-4 pl-11 text-base focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none" />
      </label>
      <p className="mt-3 text-sm text-muted" aria-live="polite">{!q.trim() ? "" : hits.length ? `${hits.length} result${hits.length === 1 ? "" : "s"}` : `Nothing here is called “${q.trim()}”. Try one word of it.`}</p>
      <ul className="mt-2 divide-y divide-line rounded-panel border border-line bg-paper empty:hidden">
        {hits.map((h) => (
          <li key={h.kind + h.href + h.label}>
            <Link href={h.href} className="flex items-center gap-3 px-4 py-3 hover:bg-pale/60">
              <span className="w-16 shrink-0 text-2xs text-muted">{h.kind}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{h.label}</span>
              <span className="hidden text-2xs text-muted sm:block">{h.sub}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
