import type { Metadata } from "next";
import { getMetrics } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequireAdmin } from "@/components/ui/Can";

export const metadata: Metadata = { title: "Usage" };

export default async function UsagePage() {
  const { usage: u } = await getMetrics();
  const rows: [string, string][] = [
    ["Sites", String(u.sites)], ["Cameras", String(u.cameras)], ["Incidents today", String(u.incidentsToday)],
    ["Alerts today", String(u.alertsToday)], ["Phone calls today", String(u.callsToday)], ["False alarm rate", `${Math.round(u.falseAlarmRate * 100)}%`],
  ];
  return (
    <RequireAdmin>
      <PageHeader title="Usage" description="Across the whole platform, today." />
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-3">
        {rows.map(([l, v]) => (
          <div key={l} className="bg-paper px-5 py-5">
            <dt className="text-sm text-muted">{l}</dt>
            <dd className="mt-1 font-wide text-3xl font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </RequireAdmin>
  );
}
