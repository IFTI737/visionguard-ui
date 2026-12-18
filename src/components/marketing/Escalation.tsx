"use client";

import { useEffect, useRef } from "react";

/** What happens after a high-risk incident opens, in order. This is a real sequence, so it is a timeline. */
const STEPS = [
  { at: "0:00", title: "The incident opens", body: "A person on the roof edge at 2:40 am. VisionGuard saves a snapshot and scores the risk at 85." },
  { at: "0:01", title: "The people on duty are told", body: "Karim and Nasrin get it in the app. Rahim gets the same snapshot on Telegram." },
  { at: "2:00", title: "Nobody has answered, so it calls", body: "VisionGuard phones the call list in order. Karim first, then Nasrin, then the guard on the night shift." },
  { at: "2:40", title: "Someone presses 1", body: "Nasrin picks up and presses 1. The calls stop for everyone, and the incident shows who took it and when." },
];

/**
 * The line beside the steps fills as the visitor scrolls through the section.
 * One CSS variable is written per frame while it is on screen; nothing re-renders.
 */
export function Escalation() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = window.innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      el.style.setProperty("--fill", p.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  return (
    <ol ref={list} className="relative" style={{ "--fill": 0 } as React.CSSProperties}>
      <span aria-hidden className="absolute top-2 bottom-2 left-[4.5rem] w-px bg-line sm:left-[5.5rem]" />
      <span aria-hidden className="absolute top-2 left-[4.5rem] w-px origin-top bg-ink sm:left-[5.5rem]"
        style={{ height: "calc(100% - 1rem)", transform: "scaleY(var(--fill))" }} />
      {STEPS.map((s, i) => (
        <li key={s.at} className="relative grid grid-cols-[4.5rem_1fr] gap-x-6 pb-12 last:pb-0 sm:grid-cols-[5.5rem_1fr] sm:gap-x-10">
          <span className="pt-0.5 font-mono text-sm text-muted tabular-nums">{s.at}</span>
          <span aria-hidden className="absolute top-1.5 left-[4.5rem] size-3 -translate-x-1/2 rounded-full border-2 border-paper bg-ink sm:left-[5.5rem]"
            style={{ opacity: `clamp(0.25, calc((var(--fill) - ${i / STEPS.length - 0.02}) * 8), 1)` }} />
          <div style={{ opacity: `clamp(0.72, calc((var(--fill) - ${i / STEPS.length - 0.05}) * 6), 1)` }}>
            <h3 className="type-heading text-2xl text-ink sm:text-3xl">{s.title}</h3>
            <p className="mt-2 max-w-[52ch] text-[0.9375rem] leading-relaxed text-ink-2">{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
