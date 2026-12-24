"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import type { NavGroup } from "./nav";

/** Ctrl K (or /): jump to any page, or search this site's incidents and cameras. */
export function QuickSearch({ groups, searchHref }: { groups: NavGroup[]; searchHref?: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState(0);

  const open = () => { setQ(""); setPicked(0); dialog.current?.showModal(); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).matches?.("input, textarea, select");
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        if (document.querySelector("dialog[open]")) return;
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const needle = q.trim().toLowerCase();
  const pages = groups.flatMap((g) => g.items.map((i) => ({ label: i.label, sub: g.label, href: i.href, icon: i.icon }))).filter((i) => i.label.toLowerCase().includes(needle));
  const results = searchHref && needle.length > 1 ? [...pages, { label: `Search this site for “${q.trim()}”`, sub: "", href: `${searchHref}?q=${encodeURIComponent(q.trim())}`, icon: Search }] : pages;
  const current = Math.min(picked, results.length - 1);
  const go = (href: string) => { dialog.current?.close(); router.push(href); };

  return (
    <>
      <button type="button" onClick={open} aria-label="Search"
        className="flex h-9 items-center gap-2.5 rounded-ctl border border-line bg-paper px-2.5 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink sm:w-60">
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="hidden flex-1 text-left sm:inline">Go to or search</span>
        <kbd className="hidden rounded-[4px] bg-pale px-1.5 font-sans text-2xs sm:inline">Ctrl K</kbd>
      </button>
      <dialog ref={dialog} aria-label="Search" onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        className="dialog mx-auto mt-[12dvh] w-[min(34rem,calc(100vw-2rem))] rounded-sheet border border-line bg-paper p-0 text-ink backdrop:bg-night/60">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 text-muted" aria-hidden />
          <input autoFocus value={q} aria-label="Go to a page or search" placeholder={searchHref ? "A page, a camera, an incident" : "Go to a page"}
            onChange={(e) => { setQ(e.target.value); setPicked(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setPicked(Math.min(current + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setPicked(Math.max(current - 1, 0)); }
              if (e.key === "Enter" && results[current]) go(results[current].href);
            }}
            className="h-13 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
        </div>
        <ul className="max-h-80 overflow-y-auto p-2">
          {results.map((r, i) => (
            <li key={r.href}>
              <button type="button" tabIndex={-1} onClick={() => go(r.href)} onPointerMove={() => setPicked(i)}
                className={`flex h-10 w-full items-center gap-3 rounded-ctl px-3 text-left text-sm ${i === current ? "bg-pale text-ink" : "text-ink-2"}`}>
                <r.icon className="size-4 text-muted" aria-hidden />
                <span className="flex-1 truncate">{r.label}</span>
                {i === current ? <CornerDownLeft className="size-4 text-muted" aria-hidden /> : <span className="text-2xs text-muted">{r.sub}</span>}
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="px-3 py-4 text-sm text-muted">No page with that name.</li>}
        </ul>
      </dialog>
    </>
  );
}
