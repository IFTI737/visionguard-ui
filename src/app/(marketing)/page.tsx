import Link from "next/link";
import { isLive } from "@/lib/data-source";
import type { Metadata } from "next";
import { money } from "@/lib/format";
import { HeroFlight } from "@/components/marketing/HeroFlight";
import { ZoneClock } from "@/components/marketing/ZoneClock";
import { Escalation } from "@/components/marketing/Escalation";
import { packs } from "@/lib/api/mock"; // the backend gives packs only after login
import { Catalog } from "@/components/marketing/Catalog";
import { PlanTable } from "@/components/marketing/PlanTable";
import { buttonClass } from "@/components/ui/Button";
import { VideoWell } from "@/components/ui/VideoWell";
import { WALKWAY_BOXES } from "@/lib/walkway";

export const metadata: Metadata = {
  title: { absolute: "VisionGuard: your CCTV, watched" },
  description: "VisionGuard watches the CCTV you already have and tells the right person when someone enters a place they shouldn't.",
};

const PLACE: Record<string, string> = {
  core: "Homes",
  farm: "Farms",
  shop: "Shops",
  construction: "Building sites",
  workplace: "Offices and factories",
};

const SOURCES = [
  { name: "The DVR or NVR on your wall", body: "A small gateway on your network reads the streams your recorder already makes. Your recordings stay where they are." },
  { name: "IP cameras", body: "Add a camera by its address in the app. Each one gets its own zones, hours and rules." },
  { name: "An old Android phone", body: "Open the camera page on the phone and scan the code from the app. It becomes a camera in a minute." },
];

const WALKWAY_ZONE: [number, number][] = [[0.55, 0.32], [0.82, 0.3], [0.9, 0.98], [0.6, 0.98]];

export default function HomePage() {
  return (
    <>
      <HeroFlight priceFrom={money(49_900)} />

      {/* Rules: a working example instead of a feature list */}
      <section id="how" className="scroll-mt-16 border-t border-line">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-36">
          <h2 className="type-display max-w-[18ch] text-[clamp(2.25rem,5vw,4rem)] leading-[1] text-ink">
            You draw the place. You pick the hours.
          </h2>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-ink-2">
            Mark the walkway, the roof edge or the shed door on the camera picture. Everything outside your zones, and everything outside your hours, stays quiet.
          </p>
          <div className="mt-14 lg:mt-20"><ZoneClock /></div>
        </div>
      </section>

      {/* One incident, with the evidence for its score */}
      <section className="border-t border-line bg-pale">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20 lg:py-32">
          <div>
            <h2 className="type-display text-[clamp(2.25rem,4.4vw,3.6rem)] leading-[1.02] text-ink">One incident, not fifty alerts</h2>
            <div className="mt-6 flex max-w-[50ch] flex-col gap-4 text-[1.0625rem] leading-relaxed text-ink-2">
              <p>A person standing on your walkway for a minute is one event. Every detection from it goes into a single incident, so your phone buzzes once.</p>
              <p>Each incident gets a risk score from 0 to 100, and you can see why. Under 50 stays in the app. Over 80 starts phone calls.</p>
              <p>When it was a false alarm, one tap teaches the rule. The next night is quieter.</p>
            </div>
          </div>

          <figure className="overflow-hidden rounded-sheet border border-line bg-paper" aria-label="An incident as it appears in the VisionGuard app">
            <VideoWell src="/demo/walkway-person.jpg" alt="Walkway camera: one person inside the restricted zone" name="Side walkway"
              time="21:22:15" label="SNAPSHOT" boxes={WALKWAY_BOXES} zone={WALKWAY_ZONE} zoneAlert sizes="(min-width: 1024px) 50vw, 100vw" />
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-ink">Person on the side walkway</p>
                  <p className="text-sm text-muted">Rahim&rsquo;s House, Uttara · 9:22 pm</p>
                </div>
                <span className="rounded-full bg-danger-tint px-3 py-1 text-sm font-medium text-danger">Risk 70</span>
              </div>
              <dl className="mt-5 grid gap-2.5 border-t border-line pt-5 text-[0.9375rem]">
                <div className="flex justify-between"><dt className="text-ink-2">Person detected inside the zone</dt><dd className="tabular-nums text-ink">+30</dd></div>
                <div className="flex justify-between"><dt className="text-ink-2">Restricted zone after 6 pm</dt><dd className="tabular-nums text-ink">+40</dd></div>
              </dl>
              <dl className="mt-5 grid gap-2.5 border-t border-line pt-5 text-[0.9375rem]">
                <div className="flex justify-between"><dt className="text-ink-2">App: Karim, Nasrin</dt><dd className="text-success">Seen by Karim</dd></div>
                <div className="flex justify-between"><dt className="text-ink-2">Telegram: Rahim</dt><dd className="text-muted">Delivered</dd></div>
                <div className="flex justify-between"><dt className="text-ink-2">Phone call list</dt><dd className="text-muted">Not needed</dd></div>
              </dl>
            </div>
          </figure>
        </div>
      </section>

      {/* Escalation: a real sequence */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 lg:py-36">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="type-display max-w-[14ch] text-[clamp(2.25rem,4.4vw,3.6rem)] leading-[1.02] text-ink">If nobody answers, it phones.</h2>
            <p className="mt-6 max-w-[44ch] text-[1.0625rem] leading-relaxed text-ink-2">
              People sleep through notifications. For the incidents that matter, VisionGuard keeps going down your call list until a person says they have it.
            </p>
          </div>
          <Escalation />
        </div>
      </section>

      {/* Places, in large type: the scale changes here on purpose */}
      <section id="places" className="scroll-mt-16 border-t border-line bg-pale">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h2 className="type-heading text-2xl text-ink sm:text-3xl">Ready-made rules for the place you protect</h2>
            <p className="max-w-[46ch] text-[0.9375rem] text-ink-2">Every plan starts with the home rules. Add a pack for your kind of place.</p>
          </div>
          <ul className="mt-10 border-t border-line-strong">
            {packs.map((p) => (
              <li key={p.code} className="group grid gap-3 border-b border-line-strong py-7 transition-colors lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_9rem] lg:items-baseline lg:gap-10">
                <h3 className="type-display text-[clamp(2.25rem,4.6vw,4.25rem)] leading-[0.95] text-ink-2 transition-colors group-hover:text-ink">
                  {PLACE[p.code] ?? p.name}
                </h3>
                <p className="max-w-[56ch] text-[0.9375rem] leading-relaxed text-ink-2">{p.templates.map((t) => t.name).join(". ")}.</p>
                <p className="text-[0.9375rem] whitespace-nowrap text-muted lg:text-right">{p.priceMinor ? `${money(p.priceMinor)} a month` : "Included"}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Works with what you have */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-20 lg:py-32">
          <div>
            <h2 className="type-display max-w-[13ch] text-[clamp(2.25rem,4.4vw,3.6rem)] leading-[1.02] text-ink">No new cameras.</h2>
            <p className="mt-6 max-w-[44ch] text-[1.0625rem] leading-relaxed text-ink-2">
              VisionGuard works with what is already on your walls. Only incident snapshots leave your building.
            </p>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {SOURCES.map((s) => (
              <div key={s.name} className="grid gap-2 py-6 sm:grid-cols-[13rem_1fr] sm:gap-8">
                <dt className="font-semibold text-ink">{s.name}</dt>
                <dd className="text-[0.9375rem] leading-relaxed text-ink-2">{s.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-line bg-pale">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="type-display text-[clamp(2.25rem,4.4vw,3.6rem)] leading-[1.02] text-ink">Priced per site, in taka</h2>
            <Link href="/pricing" className="text-[0.9375rem] font-medium text-brand-dark underline-offset-4 hover:underline">Compare plans in detail</Link>
          </div>
          <Catalog>{(plans) => <PlanTable plans={plans} />}</Catalog>
        </div>
      </section>

      {/* Closing */}
      <section className="border-t border-line bg-paper text-ink">
        <div className="mx-auto max-w-7xl px-5 py-28 sm:px-8 lg:py-40">
          <h2 className="type-display max-w-[16ch] text-[clamp(2.75rem,7vw,6rem)] leading-[0.94] text-ink">
            Try it tonight on a camera you already have.
          </h2>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/register" className={buttonClass("primary", "lg", "rounded-full px-7")}>Start free for 14 days</Link>
            <Link href="/login" className={buttonClass("secondary", "lg", "rounded-full border-line-strong bg-transparent px-7")}>{isLive ? "Log in" : "Open the demo"}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
