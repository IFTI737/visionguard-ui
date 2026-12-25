import Link from "next/link";
import { ago, clock, nowMs } from "@/lib/format";
import type { Camera, Incident } from "@/lib/api/types";
import { Thumb } from "./Thumb";

const HOUR = 3600_000;
const SPAN = 24 * HOUR;
const DHAKA = 6 * HOUR; // Bangladesh has no summer time, so the offset never changes

const colour = (i: Incident) =>
  i.status === "resolved" || i.status === "false_alarm" ? "bg-line-strong" : i.severity === "critical" || i.severity === "high" ? "bg-danger" : "bg-warn-fill";

/**
 * The last 24 hours, one line per camera, like the scrub bar of a DVR.
 * Each mark is an incident; point at it to see the picture, press it to open it. Night is shaded.
 */
export function DayStrip({ siteId, cameras, incidents }: { siteId: string; cameras: Camera[]; incidents: Incident[] }) {
  const now = nowMs();
  const start = now - SPAN;
  const at = (ms: number) => ((ms - start) / SPAN) * 100;
  const localHour = (ms: number) => Math.floor(((ms + DHAKA) % (24 * HOUR)) / HOUR);
  const firstHour = Math.ceil(start / HOUR) * HOUR;
  const ticks = Array.from({ length: 24 }, (_, i) => firstHour + i * HOUR).filter((t) => localHour(t) % 3 === 0);
  // 22:00 to 06:00, cut to the part inside the window
  const nights = [-1, 0, 1]
    .map((d) => Math.floor((now + DHAKA) / (24 * HOUR)) * 24 * HOUR - DHAKA + d * 24 * HOUR)
    .map((midnight) => [Math.max(midnight - 2 * HOUR, start), Math.min(midnight + 6 * HOUR, now)])
    .filter(([from, to]) => to > from);
  const today = incidents.filter((i) => Date.parse(i.startedAt) >= start);
  const waiting = today.filter((i) => i.status === "open").length;

  return (
    <section aria-label="The last 24 hours" className="rounded-panel border border-line bg-paper px-4 pt-4 pb-3 sm:px-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[0.9375rem] font-semibold text-ink">The last 24 hours</h2>
        <p className="text-sm text-muted">{today.length === 0 ? "Nothing happened on any camera" : `${today.length} incident${today.length === 1 ? "" : "s"}${waiting ? `, ${waiting} still open` : ", all handled"}`}</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[8.5rem_minmax(0,1fr)]">
        <ul className="hidden flex-col sm:flex" aria-hidden>
          {cameras.map((c) => <li key={c.id} className="flex h-9 items-center truncate pr-3 text-sm text-ink-2">{c.name}</li>)}
        </ul>
        <div className="relative">
          {nights.map(([from, to]) => <span key={from} aria-hidden className="absolute inset-y-0 bg-pale" style={{ left: `${at(from)}%`, width: `${at(to) - at(from)}%` }} />)}
          {ticks.map((t) => <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-line/70" style={{ left: `${at(t)}%` }} />)}
          <ul className="relative">
            {cameras.map((c) => (
              <li key={c.id} className="relative h-12 sm:h-9">
                <span aria-hidden className="absolute top-0.5 left-0 text-2xs text-ink-2 sm:hidden">{c.name}</span>
                <span className="sr-only">{c.name}: {today.filter((i) => i.cameraId === c.id).length} incidents</span>
                <span aria-hidden className={`absolute inset-x-0 bottom-[1.125rem] h-px ${c.status === "online" ? "bg-line-strong" : "border-t border-dashed border-warn-fill"}`} />
                {today.filter((i) => i.cameraId === c.id).map((i) => {
                  const x = at(Date.parse(i.startedAt));
                  return (
                    <Link key={i.id} href={`/sites/${siteId}/incidents/${i.id}`} aria-label={`${i.title}, ${ago(i.startedAt)}`}
                      className="group absolute bottom-0 z-10 flex h-9 w-6 -translate-x-1/2 items-center justify-center hover:z-20 focus-visible:z-20" style={{ left: `clamp(6px, ${x}%, calc(100% - 4px))` }}>
                      <span className={`strip-mark h-5 w-[5px] rounded-[2px] transition-[height] group-hover:h-7 ${colour(i)}`} />
                      <span className={`pointer-events-none absolute bottom-full mb-1 hidden w-56 gap-3 rounded-panel border border-line bg-paper p-2 text-left shadow-xl shadow-night/15 group-hover:flex group-focus-visible:flex ${x > 75 ? "right-0" : x < 25 ? "left-0" : "left-1/2 -translate-x-1/2"}`}>
                        <Thumb src={i.snapshot} alt="" w={72} />
                        <span className="min-w-0"><span className="line-clamp-2 text-2xs font-medium text-ink">{i.title}</span><span className="text-2xs text-muted">{clock(i.startedAt).slice(0, 5)}, risk {i.riskScore}</span></span>
                      </span>
                    </Link>
                  );
                })}
              </li>
            ))}
          </ul>
        </div>
        <span className="hidden sm:block" />
        <div className="relative h-6 text-2xs text-muted" aria-hidden>
          {ticks.filter((t) => at(t) < 94 && at(t) > 2).map((t) => <span key={t} className={`absolute top-1.5 -translate-x-1/2 tabular-nums ${localHour(t) % 6 || at(t) > 86 ? "max-sm:hidden" : ""}`} style={{ left: `${at(t)}%` }}>{String(localHour(t)).padStart(2, "0")}:00</span>)}
          <span className="absolute top-1.5 right-0 font-medium text-ink">Now</span>
        </div>
      </div>
    </section>
  );
}
