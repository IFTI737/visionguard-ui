"use client";

import Link from "next/link";
import { isLive } from "@/lib/data-source";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { buttonClass } from "@/components/ui/Button";
import { WALKWAY_BOXES } from "@/lib/walkway";
import { useTheme } from "@/components/theme/ThemeToggle";

/** three.js loads only in the browser, after the page is usable. */
const NightScene = dynamic(() => import("./NightScene"), { ssr: false, loading: () => null });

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

const WALKWAY_ZONE: [number, number][] = [[0.55, 0.32], [0.82, 0.3], [0.9, 0.98], [0.6, 0.98]];

/** The same story told by night (dark theme) and by day (light theme). */
const STORY = {
  night: {
    rule: "Walkway after dark",
    stamp: "2026-12-09 21:22:15",
    why: "One person inside the walkway zone after 6 pm, so the rule fired.",
    alt: "The gate camera at 9:22 pm: one person on the side walkway, inside the marked zone",
  },
  day: {
    rule: "Staff only walkway",
    stamp: "2026-12-09 13:22:15",
    why: "One person inside the staff-only zone, so the rule fired.",
    alt: "The gate camera at 1:22 pm: one person on the side walkway, inside the marked zone",
  },
};

/**
 * The first screen and the one big moment of the page.
 * The section is tall; its inside sticks to the viewport while the visitor scrolls through it.
 * Scroll progress (0 to 1) moves the 3D camera down into the gate camera, then the scene hands over
 * to the real frame that camera recorded (as IR footage at night). Progress is written to a ref and a CSS variable, never to state.
 */
export function HeroFlight({ priceFrom }: { priceFrom: string }) {
  const outer = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const small = useMedia("(max-width: 640px)");
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [alerting, setAlerting] = useState(false);

  useEffect(() => {
    const el = outer.current;
    const st = stage.current;
    if (!el || !st) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const raw = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      // With reduced motion there is no camera flight: the view cuts from wide to the camera frame.
      const p = reduced ? (raw < 0.55 ? 0 : 1) : raw;
      progress.current = p;
      st.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    const vis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [reduced]);

  const onAlert = useCallback((v: boolean) => setAlerting(v), []);
  const day = useTheme() === "light";
  const story = day ? STORY.day : STORY.night;

  return (
    <section ref={outer} aria-label="VisionGuard watching a house" className="relative h-[260vh] bg-paper text-ink">
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden" style={{ "--p": 0 } as React.CSSProperties}>
        <div className="absolute inset-0">
          <NightScene day={day} animate={!reduced} active={onScreen && tabVisible} simple={small} progress={progress} onAlert={onAlert} />
        </div>
        {/* Darken the bottom so the headline reads over any part of the scene. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-paper via-paper/70 to-transparent"
          style={{ opacity: "clamp(0, calc(1 - (var(--p) - 0.1) * 4), 1)" }} />

        {/* Opening: offer and next step */}
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-10 sm:px-8 sm:pb-14"
          style={{ opacity: "clamp(0, calc(1 - (var(--p) - 0.06) * 5), 1)", transform: "translateY(calc(var(--p) * -80px))" }}>
          <h1 className="type-display max-w-[14ch] text-[clamp(2.75rem,6.6vw,5.75rem)] leading-[0.94] text-ink">
            Your cameras see it. We tell someone.
          </h1>
          <div className="mt-7 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="max-w-[46ch] text-lg leading-relaxed text-ink-2">
                VisionGuard watches the CCTV you already have at home, on the farm or in the shop, and wakes the right person when someone walks where they shouldn&rsquo;t.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/register" className={buttonClass("primary", "lg", "rounded-full px-7")}>Start free for 14 days</Link>
                <Link href="/login" className={buttonClass("secondary", "lg", "rounded-full border-line-strong bg-transparent px-7")}>{isLive ? "Log in" : "Open the demo"}</Link>
              </div>
              <p className="mt-4 text-sm text-muted">No new cameras. Plans from {priceFrom} a month.</p>
            </div>

            {/* What the app says about the moment in the scene. */}
            <div aria-live="polite" className="w-full max-w-sm">
              <div className={`rounded-sheet border p-4 backdrop-blur-md transition-[border-color,background-color] duration-300 ${
                alerting ? "border-danger/50 bg-danger-tint/85" : "border-line-strong/70 bg-night-2/75"}`}>
                {alerting ? (
                  <>
                    <p className="flex items-center gap-2 text-sm font-medium text-danger">
                      <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-danger/70" /><span className="relative size-2 rounded-full bg-danger" /></span>
                      Risk 70 · Side walkway
                    </p>
                    <p className="mt-1.5 text-[0.9375rem] font-semibold text-ink">Person in &ldquo;{story.rule}&rdquo;</p>
                    <p className="mt-1 text-sm text-ink-2">Karim and Nasrin told in the app. Rahim told on Telegram.</p>
                  </>
                ) : (
                  <>
                    <p className="flex items-center gap-2 text-sm font-medium text-success">
                      <span className="size-2 rounded-full bg-success" aria-hidden /> Watching 3 cameras
                    </p>
                    <p className="mt-1.5 text-[0.9375rem] text-ink-2">Someone at the gate. Not in a zone, so nobody is disturbed.</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* The hand-over: the frame the gate camera recorded, as night IR footage. */}
        <div aria-hidden className="absolute inset-0 bg-paper" style={{ opacity: "clamp(0, calc((var(--p) - 0.8) * 7), 0.92)" }} />
        <div className="absolute inset-0 flex items-center justify-center px-4 sm:px-8"
          style={{ opacity: "clamp(0, calc((var(--p) - 0.8) * 7), 1)", pointerEvents: "none" }}>
          <figure className="w-full max-w-6xl" style={{ transform: "scale(calc(1.08 - (var(--p) - 0.8) * 0.4))" }}>
            <div className="relative aspect-[2752/1422] overflow-hidden rounded-panel border border-line-strong bg-night">
              <Image src="/demo/walkway-person.jpg" alt={story.alt}
                fill sizes="(min-width: 1152px) 1152px, 100vw" className={`object-cover ${day ? "" : "ir-footage"}`} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
                <polygon points={WALKWAY_ZONE.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")}
                  fill="rgba(240,98,90,0.22)" stroke="#f0625a" strokeWidth={0.4} vectorEffect="non-scaling-stroke" />
                {WALKWAY_BOXES.map((b, i) => (
                  <rect key={i} x={b.x * 100} y={b.y * 100} width={b.w * 100} height={b.h * 100}
                    fill="none" stroke="#c8f03c" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
              {WALKWAY_BOXES.map((b, i) => (
                <span key={i} className="absolute -translate-y-full bg-signal px-1.5 font-mono text-[11px] leading-5 text-signal-ink"
                  style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%` }}>{b.label}</span>
              ))}
              <span className="absolute top-3 left-3 font-mono text-xs text-white/90 sm:top-4 sm:left-4 sm:text-sm">CAM 02 · GATE</span>
              <span className="absolute top-3 right-3 font-mono text-xs text-white/90 tabular-nums sm:top-4 sm:right-4 sm:text-sm">{story.stamp}</span>
            </div>
            <figcaption className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="type-heading text-xl text-ink sm:text-2xl">This is what the gate camera saw.</span>
              <span className="text-[0.9375rem] text-ink-2">{story.why}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
