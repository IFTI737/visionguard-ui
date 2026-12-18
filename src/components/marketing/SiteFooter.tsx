"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

const LINKS = [
  ["How it works", "/#how"],
  ["For your place", "/#places"],
  ["Pricing", "/pricing"],
  ["Log in", "/login"],
  ["Support", "/support"],
] as const;

/** Dhaka time, ticking once a second. Rendered only after mount so server and browser never disagree. */
function DhakaClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">Dhaka {now ?? "--:--:--"}</span>;
}

/**
 * Footer after the portfolio's: a row of links, the local clock and a back-to-top button,
 * then the name in giant letters with a spot of colour that follows the pointer.
 */
export function SiteFooter() {
  const giant = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const onMove = (e: React.PointerEvent) => {
    const { clientX: x, clientY: y } = e;
    if (frame.current) return; // at most one update per frame
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = giant.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${x - r.left}px`);
      el.style.setProperty("--my", `${y - r.top}px`);
    });
  };

  return (
    <footer onPointerMove={onMove} className="relative overflow-hidden border-t border-line bg-paper pt-16 pb-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 font-mono text-sm text-muted sm:px-8">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          {LINKS.map(([label, href]) => (
            <Link key={href} href={href} className="transition-colors hover:text-ink">{label}</Link>
          ))}
        </nav>
        <DhakaClock />
        <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="grid size-14 place-items-center rounded-full bg-action text-on-action shadow-[0_12px_30px_-10px] shadow-brand/60 transition-transform duration-300 hover:-translate-y-1">
          <ArrowUp className="size-5" />
        </button>
      </div>

      <div ref={giant} aria-hidden
        className="giant type-display mt-14 mb-8 text-center text-[clamp(3rem,14.2vw,14.5rem)] leading-[0.8] tracking-[-0.06em] whitespace-nowrap select-none">
        VisionGuard
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-5 font-mono text-xs text-muted sm:px-8">
        <span>© 2026 VisionGuard · Grameenphone Future Maker 2026 semi-finalist</span>
        <span>Demo build with sample data · Next.js and NestJS</span>
      </div>
    </footer>
  );
}
