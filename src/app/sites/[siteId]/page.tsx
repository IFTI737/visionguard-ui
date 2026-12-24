import Link from "next/link";
import { getSite, listCameras, listIncidents, listZones } from "@/lib/api";
import { cameraProblem, feed } from "@/lib/feed";
import { ago, dateTime } from "@/lib/format";
import { ActionButton } from "@/components/ui/Actions";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Can } from "@/components/ui/Can";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { VideoWell } from "@/components/ui/VideoWell";
import { DayStrip } from "@/components/site/DayStrip";
import { PauseToggle } from "@/components/site/PauseToggle";
import { Thumb } from "@/components/site/Thumb";
import { acknowledgeIncident } from "@/resources/incident/service/incident.actions";

export default async function OverviewPage({ params }: PageProps<"/sites/[siteId]">) {
  const { siteId } = await params;
  const [site, cameras, incidents, zones] = await Promise.all([getSite(siteId), listCameras(siteId), listIncidents(siteId, undefined, 100), listZones(siteId)]);
  if (!site) return null;
  const base = `/sites/${siteId}`;
  const open = incidents.items.filter((i) => i.status === "open").sort((a, b) => b.riskScore - a.riskScore);
  const problems = cameras.filter((c) => c.status !== "online" && c.status !== "disabled");
  // The big picture is the camera with the most serious open incident, else the first one that has a picture.
  const main = cameras.find((c) => c.id === open.find((i) => i.cameraId)?.cameraId) ?? cameras.find((c) => c.image) ?? cameras[0];
  const mainZone = main && zones.find((z) => z.cameraId === main.id);
  const recent = incidents.items.filter((i) => i.status !== "open").slice(0, 5);

  const headline = site.mode === "paused" ? "Alerts are paused" : open.length ? `${open.length} incident${open.length === 1 ? "" : "s"} waiting for you` : cameras.length ? "All quiet" : "Let’s connect your first camera";
  const sub = site.mode === "paused" ? `Nobody is told about anything until ${site.pausedUntil ? dateTime(site.pausedUntil) : "you start again"}.`
    : open.length ? `The newest started ${ago(open.map((i) => i.startedAt).sort().at(-1)!).toLowerCase()}.`
    : incidents.items[0] ? `The last incident was ${ago(incidents.items[0].startedAt).toLowerCase()}.` : "Nothing has happened here yet.";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">{site.name}</p>
          <h1 className="type-display mt-1 text-[2rem] leading-tight text-ink sm:text-[2.5rem]">{headline}</h1>
          <p className="mt-1.5 text-[0.9375rem] text-muted">{sub}</p>
        </div>
        <PauseToggle siteId={siteId} paused={site.mode === "paused"} />
      </header>

      {cameras.length === 0 ? (
        <Panel flush>
          <EmptyState title="No cameras yet" body="Add the box that sits on your network, then the cameras it can see. Most homes are ready in about ten minutes."
            action={<Can perm="cameras.manage"><LinkButton href={`${base}/devices`}>Add your first device</LinkButton></Can>} />
        </Panel>
      ) : (
        <>
          <DayStrip siteId={siteId} cameras={cameras} incidents={incidents.items} />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
            <section aria-label={`Newest picture: ${main.name}`} className="overflow-hidden rounded-panel border border-line bg-paper">
              <VideoWell {...feed(main)} zone={mainZone?.polygon} zoneAlert={open.some((i) => i.cameraId === main.id)} priority />
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm sm:px-5">
                <span className="truncate text-muted">{mainZone ? `Watching “${mainZone.name}”` : "No zone drawn, so this camera never alerts"}</span>
                <Link href={`${base}/live`} className="shrink-0 font-medium text-brand hover:underline">All cameras</Link>
              </div>
            </section>

            <Panel title="Waiting for you" flush>
              {open.length + problems.length === 0 ? (
                <p className="px-5 py-6 text-sm text-muted">Nothing. Every incident is handled and every camera can see.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {open.slice(0, 4).map((i) => (
                    <li key={i.id} className="flex gap-4 px-4 py-4 sm:px-5">
                      <Thumb src={i.snapshot} alt="" w={88} />
                      <div className="min-w-0 flex-1">
                        <Link href={`${base}/incidents/${i.id}`} className="font-medium text-ink hover:text-brand">{i.title}</Link>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted"><SeverityBadge severity={i.severity} /> {ago(i.startedAt)}</p>
                        <Can perm="incidents.manage">
                          <ActionButton size="sm" className="mt-3" label="I’m checking" done="Done. The others know you’re on it." action={acknowledgeIncident.bind(null, siteId, i.id)} />
                        </Can>
                      </div>
                    </li>
                  ))}
                  {open.length > 4 && <li className="px-5 py-3 text-sm"><Link href={`${base}/incidents`} className="font-medium text-brand hover:underline">{open.length - 4} more open</Link></li>}
                  {problems.map((c) => (
                    <li key={c.id}>
                      <Link href={`${base}/cameras/${c.id}`} className="group flex items-start justify-between gap-4 px-4 py-4 sm:px-5">
                        <span className="min-w-0"><span className="block font-medium text-ink group-hover:text-brand">{c.name}</span><span className="mt-0.5 block text-sm text-muted">{cameraProblem(c)}</span></span>
                        <StatusBadge status={c.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          {recent.length > 0 && (
            <Panel title="Already handled" flush actions={<Link href={`${base}/incidents`} className="text-sm font-medium text-brand hover:underline">All incidents</Link>}>
              <ul className="divide-y divide-line">
                {recent.map((i) => (
                  <li key={i.id}>
                    <Link href={`${base}/incidents/${i.id}`} className="group flex items-center gap-4 px-4 py-3 sm:px-5">
                      <Thumb src={i.snapshot} alt="" />
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink group-hover:text-brand">{i.title}</span><span className="block truncate text-2xs text-muted">{i.resolutionNote ?? (i.acknowledgedBy ? `${i.acknowledgedBy} is on it` : ago(i.startedAt))}</span></span>
                      <StatusBadge status={i.status} />
                      <span className="hidden w-24 text-right text-sm text-muted sm:block">{ago(i.startedAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
