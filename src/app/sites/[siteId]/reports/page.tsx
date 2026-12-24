import type { Metadata } from "next";
import { getReportSummary, getZoneMetrics, listZones } from "@/lib/api";
import { seconds } from "@/lib/format";
import { LinkButton } from "@/components/ui/Button";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage({ params }: PageProps<"/sites/[siteId]/reports">) {
  const { siteId } = await params;
  const [summary, zones] = await Promise.all([getReportSummary(siteId), listZones(siteId)]);
  const zone = zones[0];
  const hours = zone ? await getZoneMetrics(siteId, zone.id) : [];
  const mostIncidents = Math.max(...summary.byCamera.map((c) => c.incidents), 1);
  const mostPeople = Math.max(...hours.map((h) => Math.max(h.avgCount, h.baseline)), 1);
  const busy = hours.filter((h) => h.baseline > 0 && h.avgCount > h.baseline * 1.2 && h.avgCount > 0.5);
  const respond = summary.secondsToRespond;
  const facts = [
    ["Incidents", summary.incidents, summary.stillOpen ? `${summary.stillOpen} not finished` : "All finished"],
    ["False alarms", summary.falseAlarms, summary.incidents ? `${Math.round((summary.falseAlarms / summary.incidents) * 100)}% of all incidents` : "None to count"],
    ["Time to answer", respond === null ? "–" : respond < 60 ? seconds(respond) : `${(respond / 60).toFixed(1)} min`, "On average, until somebody said “I’m checking”"],
  ];
  return (
    <RequirePermission perm="reports.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Reports" description={`The last ${summary.days} days.`} actions={<LinkButton variant="secondary" href={`/sites/${siteId}/exports`}>Download as a spreadsheet</LinkButton>} />
      <dl className="mb-6 grid gap-x-10 gap-y-6 border-y border-line py-6 sm:grid-cols-3">
        {facts.map(([label, value, hint]) => (
          <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 font-wide text-4xl font-semibold text-ink tabular-nums">{value}</dd><dd className="mt-1 text-sm text-muted">{hint}</dd></div>
        ))}
      </dl>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <Panel title="Which camera sees the most">
          <ul className="flex flex-col gap-4">
            {summary.byCamera.map((c) => (
              <li key={c.camera} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-sm">
                <span className="truncate text-ink-2">{c.camera}</span>
                <span className="h-2.5 rounded-sm bg-pale"><span className="block h-full rounded-sm bg-brand" style={{ width: `${(c.incidents / mostIncidents) * 100}%` }} /></span>
                <span className="text-right text-ink tabular-nums">{c.incidents}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={zone ? `People per hour today, ${zone.name}` : "People per hour today"} description="Bars are today. The line is a normal day at that hour.">
          {hours.length === 0 ? <p className="py-6 text-sm text-muted">No numbers for today yet. They appear after the first full hour of watching.</p> : (
            <>
              <div className="flex h-44 items-end gap-1.5" role="img" aria-label="People per hour today compared with a normal day">
                {hours.map((h) => (
                  <div key={h.hour} title={`${h.hour}: ${h.avgCount}, normally ${h.baseline}`} className="relative flex h-full max-w-10 flex-1 flex-col justify-end">
                    {h.baseline > 0 && <span className="absolute inset-x-0 border-t-2 border-ink" style={{ bottom: `${(h.baseline / mostPeople) * 100}%` }} />}
                    <span className={`block rounded-t-[2px] ${busy.includes(h) ? "bg-warn-fill" : "bg-brand/70"}`} style={{ height: `${(h.avgCount / mostPeople) * 100}%` }} />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-2xs text-muted"><span>{hours[0].hour}</span><span>{hours[hours.length - 1].hour}</span></div>
              <p className="mt-3 text-sm text-ink-2">{busy.length ? `Busier than normal at ${busy.map((h) => h.hour).join(" and ")}, shown in amber.` : "Every hour so far is close to normal."}</p>
            </>
          )}
        </Panel>
      </div>
    </RequirePermission>
  );
}
