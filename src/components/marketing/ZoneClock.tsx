"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { WALKWAY_BOXES } from "@/components/ui/VideoWell";

const ZONE: [number, number][] = [[0.55, 0.32], [0.82, 0.3], [0.9, 0.98], [0.6, 0.98]];
/** The rule in this demo: "Walkway after dark", 6 pm to 6 am. */
const FROM = 18;
const TO = 6;
const armedAt = (h: number) => h >= FROM || h < TO;
const clock = (h: number) => `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "am" : "pm"}`;

/**
 * A working example of one rule. Drag the hour: the same person on the same walkway
 * is ignored at noon and becomes an alert after dark. The picture switches to IR at night,
 * as a real camera does.
 */
export function ZoneClock() {
  const [hour, setHour] = useState(21);
  const id = useId();
  const armed = armedAt(hour);
  const night = hour >= 18 || hour < 6;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
      <figure className="relative aspect-[2752/1422] overflow-hidden rounded-panel border border-line bg-night">
        <Image src="/demo/walkway-person.jpg" alt={`The side walkway at ${clock(hour)}, one person walking on it`} fill
          sizes="(min-width: 1024px) 58vw, 100vw" className={`object-cover transition-[filter] duration-500 ${night ? "ir-footage" : ""}`} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <polygon points={ZONE.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")}
            className="transition-[fill,stroke] duration-300"
            fill={armed ? "rgba(240,98,90,0.24)" : "rgba(255,255,255,0.06)"}
            stroke={armed ? "#f0625a" : "rgba(255,255,255,0.75)"}
            strokeDasharray={armed ? "0" : "6 5"} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
          <rect x={WALKWAY_BOXES[0].x * 100} y={WALKWAY_BOXES[0].y * 100} width={WALKWAY_BOXES[0].w * 100} height={WALKWAY_BOXES[0].h * 100}
            fill="none" stroke="#c8f03c" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute top-3 left-3 font-mono text-xs text-white/90 sm:text-sm">CAM 02 · SIDE WALKWAY</span>
        <span className="absolute top-3 right-3 font-mono text-xs text-white/90 tabular-nums sm:text-sm">{String(hour).padStart(2, "0")}:00</span>
      </figure>

      <div>
        <p className="text-sm text-muted">Rule: Walkway after dark, 6 pm to 6 am</p>
        <p aria-live="polite" className={`type-heading mt-3 text-3xl transition-colors sm:text-4xl ${armed ? "text-danger" : "text-ink"}`}>
          {armed ? "Alert. Karim\u2019s phone buzzes." : "Logged. Nobody is disturbed."}
        </p>
        <p className="mt-3 max-w-[44ch] text-[0.9375rem] leading-relaxed text-ink-2">
          {armed
            ? "A person inside the zone while the rule is on. The incident opens with a snapshot and a risk score, and the people on duty are told."
            : "The same person on the same walkway, but the rule is off at this hour. VisionGuard keeps the detection in the log and stays quiet."}
        </p>

        <label htmlFor={id} className="mt-8 flex items-baseline justify-between text-sm">
          <span className="font-medium text-ink">Time of day</span>
          <span className="tabular-nums text-ink-2">{clock(hour)}</span>
        </label>
        <div className="relative mt-3">
          {/* The hours the rule is on, drawn under the slider track. */}
          <div aria-hidden className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-line">
            <div className="absolute inset-y-0 left-0 bg-danger/45" style={{ width: `${(TO / 24) * 100}%` }} />
            <div className="absolute inset-y-0 right-0 bg-danger/45" style={{ width: `${((24 - FROM) / 24) * 100}%` }} />
          </div>
          <input id={id} type="range" min={0} max={23} step={1} value={hour} onChange={(e) => setHour(Number(e.target.value))}
            aria-valuetext={`${clock(hour)}, rule ${armed ? "on" : "off"}`}
            className="zone-clock relative w-full appearance-none bg-transparent" />
        </div>
        <div aria-hidden className="mt-2 flex justify-between text-xs text-muted">
          <span>Midnight</span><span>6 am</span><span>Noon</span><span>6 pm</span><span>11 pm</span>
        </div>
      </div>
    </div>
  );
}
