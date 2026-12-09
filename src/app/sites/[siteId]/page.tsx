import Link from "next/link";
import { getCamera, getOverview, getSite, listCameras, listZones } from "@/lib/api";
import { ago } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { VideoWell, WALKWAY_BOXES } from "@/components/ui/VideoWell";
import { Thumb } from "@/components/site/Thumb";
import { PauseToggle } from "@/components/site/PauseToggle";

export default async function OverviewPage({ params }: PageProps<"/sites/[siteId]">) {
  const { siteId } = await params;
  const [site, o, cams] = await Promise.all([getSite(siteId), getOverview(siteId), listCameras(siteId)]);
  if (!site) return null;
  const featured = (await getCamera(siteId, cams.find((c) => c.image.includes("person"))?.id ?? cams[0].id))!;
  const featuredZone = (await listZones(siteId, featured.id))[0];
  const base = `/sites/${siteId}`;

  const stats: [string, React.ReactNode, string][] = [
    ["Cameras online", <>{o.camerasOnline}<span className="text-muted">/{o.camerasTotal}</span></>, `${base}/cameras`],
    ["Open incidents", o.openIncidents, `${base}/incidents`],
    ["Alerts waiting", o.activeAlerts, `${base}/alerts`],
  ];

  return (
    <>
      <PageHeader
        title={site.name}
        description={site.address}
        meta={<StatusBadge status={site.mode} />}
        actions={<PauseToggle />}
      />

      <dl className="mb-6 grid grid-cols-3 divide-x divide-line rounded-panel border border-line bg-paper">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="px-4 py-4 hover:bg-pale/60 sm:px-6">
            <dt className="text-2xs text-muted sm:text-sm">{label}</dt>
            <dd className="mt-1 font-wide text-2xl font-semibold text-ink sm:text-3xl">{value}</dd>
          </Link>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <section aria-label={`Live: ${featured.name}`}>
            <VideoWell src={featured.image} alt={`Live view of ${featured.name}`} name={featured.name} sourceRef={featured.sourceRef}
              time="14:00:12" boxes={featured.image.includes("person") ? WALKWAY_BOXES : []} zone={featuredZone?.polygon}
              zoneAlert={o.openIncidents > 0} priority />
            <div className="flex items-center justify-between border-x border-b border-line bg-paper px-4 py-2.5 text-sm">
              <span className="text-muted">{featuredZone ? `Zone: ${featuredZone.name}` : "No zone drawn"}</span>
              <Link href={`${base}/live`} className="font-medium text-brand hover:underline">Open live view</Link>
            </div>
          </section>

          <Panel title="Latest incidents" flush actions={<Link href={`${base}/incidents`} className="text-sm font-medium text-brand hover:underline">See all</Link>}>
            <ul className="divide-y divide-line">
              {o.recentIncidents.map((i) => (
                <li key={i.id}>
                  <Link href={`${base}/incidents/${i.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-pale/60 sm:px-5">
                    <Thumb src={i.snapshot} alt="" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{i.title}</span>
                      <span className="mt-0.5 block text-2xs text-muted">Risk {i.riskScore} · {ago(i.startedAt)}</span>
                    </span>
                    <span className="hidden sm:block"><SeverityBadge severity={i.severity} /></span>
                    <StatusBadge status={i.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Needs attention" flush>
            {o.needsAttention.length === 0 ? (
              <p className="px-5 py-4 text-sm text-muted">Every camera is online.</p>
            ) : (
              <ul className="divide-y divide-line">
                {o.needsAttention.map((c) => (
                  <li key={c.id}>
                    <Link href={`${base}/cameras/${c.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-pale/60 sm:px-5">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-ink">{c.name}</span>
                        <span className="block text-2xs text-muted">
                          {c.status === "tampered" ? "Picture is dark. The lens may be covered." : `Last seen ${ago(c.lastSeenAt)}`}
                        </span>
                      </span>
                      <StatusBadge status={c.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Cameras" flush actions={<Link href={`${base}/cameras`} className="text-sm font-medium text-brand hover:underline">Manage</Link>}>
            <ul className="grid grid-cols-2 gap-px bg-line">
              {cams.map((c) => (
                <li key={c.id} className="bg-paper">
                  <Link href={`${base}/cameras/${c.id}`} className="block p-2 hover:bg-pale/60">
                    <VideoWell compact src={c.image} alt="" name={c.name} live={c.status === "online"} label={c.status === "tampered" ? "BLOCKED" : undefined} sizes="200px" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
