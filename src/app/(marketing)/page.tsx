import Link from "next/link";
import type { Metadata } from "next";
import { getPacks, getPlans } from "@/lib/api";
import { money } from "@/lib/format";
import { HeroVisual } from "@/components/marketing/HeroVisual";
import { PlanTable } from "@/components/marketing/PlanTable";
import { buttonClass } from "@/components/ui/Button";
import { VideoWell, WALKWAY_BOXES } from "@/components/ui/VideoWell";

export const metadata: Metadata = {
  title: { absolute: "VisionGuard: your CCTV, watched" },
  description: "VisionGuard watches the CCTV you already have and tells the right person when someone enters a place they shouldn't.",
};

const STEPS = [
  {
    title: "Connect the cameras you have",
    body: "A small gateway on your network reads your DVR or IP cameras. An old Android phone works too. Nothing leaves your building except snapshots of incidents.",
  },
  {
    title: "Draw what matters",
    body: "Mark the walkway, the roof edge or the shed door on the camera picture, and choose the hours. Everything outside your zones is ignored.",
  },
  {
    title: "The right person hears about it",
    body: "The app and Telegram first. If nobody answers in two minutes, VisionGuard phones your call list in order until someone presses 1.",
  },
];

const PLACE: Record<string, string> = {
  core: "Homes and buildings",
  farm: "Farms",
  shop: "Shops and showrooms",
  construction: "Building sites",
  workplace: "Offices and factories",
};

const WALKWAY_ZONE: [number, number][] = [[0.55, 0.32], [0.82, 0.3], [0.9, 0.98], [0.6, 0.98]];

export default async function HomePage() {
  const [plans, packs] = await Promise.all([getPlans(), getPacks()]);
  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden border-b border-line bg-pale">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-12 pb-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10 lg:pt-16 lg:pb-14">
          <div>
            <h1 className="type-display text-[2.6rem] leading-[1.02] text-ink sm:text-display-m">
              Your CCTV sees everything. Now it tells someone.
            </h1>
            <p className="measure mt-6 text-lg text-ink-2">
              VisionGuard watches the cameras you already have at home, on the farm or in the shop. When someone walks into a place
              you marked, the right person hears about it in seconds, and nobody has to sit and watch a screen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={buttonClass("primary", "lg")}>Start free for 14 days</Link>
              <Link href="/login" className={buttonClass("secondary", "lg")}>Open the demo</Link>
            </div>
            <p className="mt-5 text-sm text-muted">Works with the DVR and IP cameras on your wall. Plans from {money(plans[0].priceMinor)} a month.</p>
          </div>
          <div className="-mx-5 sm:mx-0">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* How it works: a real sequence, so it is numbered */}
      <section id="how" className="scroll-mt-16 border-b border-line">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <h2 className="type-display max-w-2xl text-4xl text-ink sm:text-display-s">From camera to phone call in three steps</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-2 border-ink pt-5">
                <span className="font-wide text-5xl font-semibold text-line-strong" aria-hidden>{i + 1}</span>
                <h3 className="mt-3 text-xl font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The product itself, not a feature grid */}
      <section className="border-b border-line bg-pale">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
          <div>
            <h2 className="type-display text-4xl text-ink sm:text-display-s">One incident, not fifty alerts</h2>
            <div className="measure mt-6 flex flex-col gap-4 text-[0.9375rem] leading-relaxed text-ink-2">
              <p>A person standing on your walkway for a minute is one event. VisionGuard groups every detection from it into a single incident, so your phone buzzes once.</p>
              <p>Each incident gets a risk score from 0 to 100, and you can see exactly why: who was seen, which zone, what time. Under 50 stays in the app. Over 80 starts phone calls.</p>
              <p>When it was a false alarm, one tap teaches the rule. The next night is quieter.</p>
            </div>
          </div>

          <figure className="overflow-hidden rounded-panel border border-line bg-paper shadow-xl shadow-night/5" aria-label="An incident as it appears in the VisionGuard app">
            <VideoWell src="/demo/walkway-person.jpg" alt="Walkway camera: one person inside the restricted zone" name="Side walkway"
              time="21:22:15" label="SNAPSHOT" boxes={WALKWAY_BOXES} zone={WALKWAY_ZONE} zoneAlert sizes="(min-width: 1024px) 50vw, 100vw" />
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">Person on the side walkway</p>
                  <p className="text-2xs text-muted">Rahim&rsquo;s House, Uttara · 9:22 pm</p>
                </div>
                <span className="rounded-ctl bg-danger-tint px-2 py-0.5 text-2xs font-medium text-danger">Risk 70</span>
              </div>
              <ul className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-sm">
                <li className="flex justify-between"><span className="text-ink-2">Person detected inside the zone</span><span className="tabular-nums">+30</span></li>
                <li className="flex justify-between"><span className="text-ink-2">Restricted zone after 6 pm</span><span className="tabular-nums">+40</span></li>
              </ul>
              <ol className="mt-4 flex flex-col gap-1.5 border-t border-line pt-4 text-sm">
                <li className="flex justify-between"><span className="text-ink-2">App: Karim, Nasrin</span><span className="text-success">Seen by Karim</span></li>
                <li className="flex justify-between"><span className="text-ink-2">Telegram: Rahim</span><span className="text-muted">Delivered</span></li>
                <li className="flex justify-between"><span className="text-ink-2">Phone call list</span><span className="text-muted">Not needed</span></li>
              </ol>
            </div>
          </figure>
        </div>
      </section>

      {/* Packs */}
      <section id="packs" className="scroll-mt-16 border-b border-line">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
            <div>
              <h2 className="type-display text-4xl text-ink sm:text-display-s">Rules for the place you protect</h2>
              <p className="measure mt-5 text-[0.9375rem] leading-relaxed text-ink-2">
                Every plan starts with the core rules. Add a pack and you get ready-made rules for your kind of place, tuned for how it is used in Bangladesh.
              </p>
            </div>
            <ul className="divide-y divide-line border-y border-line">
              {packs.map((p) => (
                <li key={p.code} className="grid gap-2 py-5 sm:grid-cols-[12rem_1fr_auto] sm:gap-6">
                  <h3 className="font-semibold text-ink">{PLACE[p.code] ?? p.name}</h3>
                  <p className="text-[0.9375rem] text-ink-2">{p.templates.map((t) => t.name).join(". ")}.</p>
                  <p className="text-sm whitespace-nowrap text-muted sm:text-right">{p.priceMinor ? `${money(p.priceMinor)} / month` : "Included"}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-b border-line bg-pale">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="type-display text-4xl text-ink sm:text-display-s">Priced per site, in taka</h2>
            <Link href="/pricing" className="text-[0.9375rem] font-medium text-brand hover:underline">Compare plans in detail</Link>
          </div>
          <PlanTable plans={plans} />
        </div>
      </section>

      {/* Closing */}
      <section>
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:py-20">
          <h2 className="type-display max-w-xl text-4xl text-ink sm:text-display-s">Try it on a camera you already have</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/register" className={buttonClass("primary", "lg")}>Start free for 14 days</Link>
            <Link href="/login" className={buttonClass("ghost", "lg")}>Open the demo</Link>
          </div>
        </div>
      </section>
    </>
  );
}
