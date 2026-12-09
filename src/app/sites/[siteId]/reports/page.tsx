import type { Metadata } from "next";
import { getReportSummary, getZoneMetrics, listZones } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { RequirePermission } from "@/components/ui/Can";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage({ params }: PageProps<"/sites/[siteId]/reports">) {
  const { siteId } = await params;
  const [sum, metrics, zones] = await Promise.all([getReportSummary(siteId), getZoneMetrics(), listZones(siteId)]);
  const maxCam = Math.max(...sum.byCamera.map((c) => c.incidents), 1);
  const maxM = Math.max(...metrics.map((m) => Math.max(m.avgCount, m.baseline)), 1);
  return (
    <RequirePermission perm="reports.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Reports" description="The last 7 days at this site." />
      <dl className="mb-6 grid grid-cols-1 divide-y divide-line rounded-panel border border-line bg-paper sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          ["Incidents", sum.incidents7d, "in the last 7 days"],
          ["False alarms", sum.falseAlarms7d, `${Math.round((sum.falseAlarms7d / sum.incidents7d) * 100)}% of incidents`],
          ["Time to respond", `${sum.medianAckMinutes} min`, "median, first alert to acknowledged"],
        ].map(([l, v, h]) => (
          <div key={l as string} className="px-5 py-4">
            <dt className="text-sm text-muted">{l}</dt>
            <dd className="mt-1 font-wide text-3xl font-semibold text-ink">{v}</dd>
            <dd className="text-2xs text-muted">{h}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Incidents by camera">
          <ul className="flex flex-col gap-3">
            {sum.byCamera.map((c) => (
              <li key={c.camera} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-sm">
                <span className="truncate text-ink-2">{c.camera}</span>
                <span className="h-2.5 rounded-sm bg-pale"><span className="block h-full rounded-sm bg-brand" style={{ width: `${(c.incidents / maxCam) * 100}%` }} /></span>
                <span className="text-right tabular-nums text-ink">{c.incidents}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={`People per hour today · ${zones[0]?.name ?? "zone"}`} description="Bars are today. The line marks a normal day for this hour, learned over the last weeks.">
          <div className="flex h-44 items-end gap-1.5" role="img" aria-label="People per hour today compared with a normal day">
            {metrics.map((m) => (
              <div key={m.hour} className="relative flex h-full flex-1 flex-col justify-end">
                <span className="absolute inset-x-0 border-t-2 border-ink" style={{ bottom: `${(m.baseline / maxM) * 100}%` }} />
                <span className={`block rounded-t-sm ${m.avgCount > m.baseline * 1.2 && m.avgCount > 0.5 ? "bg-warn-fill" : "bg-brand/70"}`} style={{ height: `${(m.avgCount / maxM) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-2xs text-muted"><span>00:00</span><span>06:00</span><span>13:00</span></div>
          <p className="mt-3 text-sm text-ink-2">Busier than normal at 08:00 (2.4 vs 1.9). Amber bars are 20% or more above normal.</p>
        </Panel>
      </div>
    </RequirePermission>
  );
}
