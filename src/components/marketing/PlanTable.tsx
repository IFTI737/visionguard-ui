import Link from "next/link";
import type { Plan } from "@/lib/api";
import { money } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";

/** Plans side by side. The middle one is what most homes and small farms pick. */
export function PlanTable({ plans }: { plans: Plan[] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-panel border border-line bg-line md:grid-cols-3">
      {plans.map((p) => {
        const featured = p.code === "standard";
        return (
          <div key={p.code} className={`flex flex-col p-6 sm:p-7 bg-paper ${featured ? "relative z-10 ring-2 ring-brand md:-my-px" : ""}`}>
            <div className="flex items-baseline justify-between">
              <h3 className="font-wide text-xl font-semibold text-ink">{p.name}</h3>
              {featured && <span className="text-2xs font-medium text-brand">Most homes pick this</span>}
            </div>
            <p className="mt-4">
              <span className="font-wide text-4xl font-semibold text-ink">{money(p.priceMinor)}</span>
              <span className={`text-sm text-muted`}> / month</span>
            </p>
            <ul className={`mt-5 flex flex-1 flex-col gap-2 text-[0.9375rem] text-ink-2`}>
              <li>Up to {p.cameraLimit} cameras</li>
              <li>{p.memberLimit ? `${p.memberLimit} people on the team` : "No limit on team size"}</li>
              <li>{p.packSlots ? `Core pack plus ${p.packSlots} more` : "Core pack"}</li>
              <li>Clips kept {p.retentionDays} days</li>
            </ul>
            <Link href="/register" className={`${buttonClass(featured ? "primary" : "secondary", "lg")} mt-7`}>
              Try {p.name} free
            </Link>
          </div>
        );
      })}
    </div>
  );
}
