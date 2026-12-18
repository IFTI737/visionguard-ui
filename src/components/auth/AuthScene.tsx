"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "@/components/theme/ThemeToggle";

const NightScene = dynamic(() => import("@/components/marketing/NightScene"), { ssr: false, loading: () => null });

function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * The sign-in pages' live view: the compound from the home page, held at a three-quarter angle.
 * The visitor keeps walking their loop, and the card at the bottom says what the app would say.
 */
export function AuthScene() {
  const day = useTheme() === "light";
  const reduced = useReducedMotion();
  const walk = useRef(0); // the visitor walks freely; the camera is held with camAt
  const [alerting, setAlerting] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const onAlert = useCallback((v: boolean) => setAlerting(v), []);

  useEffect(() => {
    const vis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  return (
    <div className="relative size-full overflow-hidden rounded-[22px]">
      <NightScene day={day} camAt={0.5} animate={!reduced} active={tabVisible} simple={false} progress={walk} onAlert={onAlert} />

      <p className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-line bg-paper/80 px-3 py-1.5 text-sm text-ink-2 backdrop-blur">
        <span className="size-2 rounded-full bg-success" aria-hidden /> Rahim&rsquo;s House · 3 cameras
      </p>

      <div aria-live="polite" className="absolute inset-x-4 bottom-4 sm:right-auto sm:w-[22rem]">
        <div className={`rounded-sheet border p-4 backdrop-blur-md transition-[border-color,background-color] duration-300 ${
          alerting ? "border-danger/50 bg-danger-tint/90" : "border-line-strong/70 bg-night-2/85"}`}>
          {alerting ? (
            <>
              <p className="flex items-center gap-2 text-sm font-medium text-danger">
                <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-danger/70" /><span className="relative size-2 rounded-full bg-danger" /></span>
                Risk 70 · Side walkway
              </p>
              <p className="mt-1.5 text-[0.9375rem] font-semibold text-ink">Person in &ldquo;{day ? "Staff only walkway" : "Walkway after dark"}&rdquo;</p>
              <p className="mt-1 text-sm text-ink-2">Karim and Nasrin told in the app. Rahim told on Telegram.</p>
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 text-sm font-medium text-success">
                <span className="size-2 rounded-full bg-success" aria-hidden /> All quiet
              </p>
              <p className="mt-1.5 text-[0.9375rem] text-ink-2">Someone at the gate. Not in a zone, so nobody is disturbed.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
