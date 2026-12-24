import type { Metadata } from "next";
import type { Plan } from "@/lib/api";
import { packs } from "@/lib/api/mock"; // the backend gives packs only after login
import { money } from "@/lib/format";
import { Catalog } from "@/components/marketing/Catalog";
import { PlanTable } from "@/components/marketing/PlanTable";

export const metadata: Metadata = { title: "Pricing" };

const ROWS: [string, (p: Plan) => string][] = [
  ["Price per month", (p) => money(p.priceMinor)],
  ["Cameras", (p) => `Up to ${p.cameraLimit}`],
  ["People on the team", (p) => (p.memberLimit ? `Up to ${p.memberLimit}` : "No limit")],
  ["Extra packs", (p) => (p.packSlots ? String(p.packSlots) : "None")],
  ["Clips and snapshots kept", (p) => `${p.retentionDays} days`],
  ["App, browser and Telegram alerts", () => "Yes"],
  ["Phone call escalation", () => "Yes"],
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
      <h1 className="type-display max-w-2xl text-4xl text-ink sm:text-display-m">Pricing</h1>
      <p className="measure mt-4 text-lg text-ink-2">One price per site. Every plan is free for 14 days, and you can change or cancel any month.</p>

      <Catalog>{(plans) => (<>
      <h2 className="sr-only">Plans</h2>
      <div className="mt-12"><PlanTable plans={plans} /></div>

      <h2 className="type-heading mt-16 text-2xl text-ink">Compare plans</h2>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-[0.9375rem]">
          <caption className="sr-only">Plan comparison</caption>
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-3 pr-4 font-medium text-muted">Feature</th>
              {plans.map((p) => <th key={p.code} scope="col" className="px-4 py-3 font-semibold text-ink">{p.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([label, get]) => (
              <tr key={label} className="border-b border-line">
                <th scope="row" className="py-3 pr-4 font-normal text-ink-2">{label}</th>
                {plans.map((p) => <td key={p.code} className="px-4 py-3 text-ink">{get(p)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      </>)}</Catalog>

      <h2 className="type-heading mt-16 text-2xl text-ink">Packs</h2>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {packs.map((p) => (
          <li key={p.code} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr_auto] sm:gap-6">
            <span className="font-semibold text-ink">{p.name}</span>
            <span className="text-ink-2">{p.description}</span>
            <span className="text-muted sm:text-right">{p.priceMinor ? `${money(p.priceMinor)} / month` : "Included"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
