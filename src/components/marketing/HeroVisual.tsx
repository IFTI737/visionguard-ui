"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/** three.js only runs in the browser, and only after the page is usable. */
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

function useMedia(query: string, serverValue = false) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export function HeroVisual() {
  const wrap = useRef<HTMLDivElement>(null);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const small = useMedia("(max-width: 640px)");
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [alerting, setAlerting] = useState(false);

  // Stop drawing frames when the hero is scrolled away or the tab is hidden.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const vis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, []);

  const onAlert = useCallback((v: boolean) => setAlerting(v), []);
  const showAlert = alerting || reduced;

  return (
    <div ref={wrap} className="relative aspect-[4/3] w-full">
      <HeroScene animate={!reduced} active={onScreen && tabVisible} simple={small} onAlert={onAlert} />

      {/* The product's real answer to the moment in the scene. */}
      <div aria-live="polite" className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-80">
        <div className={`rounded-panel border bg-paper/95 p-3.5 shadow-lg shadow-night/10 backdrop-blur transition-[opacity,transform] duration-300 ${
          showAlert ? "translate-y-0 border-danger/40 opacity-100" : "translate-y-1 border-line opacity-90"}`}>
          {showAlert ? (
            <>
              <p className="flex items-center gap-2 text-2xs font-medium text-danger">
                <span className="size-1.5 rounded-full bg-danger" aria-hidden /> High · risk 70
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">Person in &ldquo;Walkway after dark&rdquo;</p>
              <p className="mt-0.5 text-2xs text-muted">Karim told in the app. Rahim told on Telegram. Phone call in 2 min if nobody answers.</p>
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 text-2xs font-medium text-success">
                <span className="size-1.5 rounded-full bg-success" aria-hidden /> Watching 3 cameras
              </p>
              <p className="mt-1 text-sm text-ink-2">Someone at the gate. Not in a zone, so nobody is disturbed.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
