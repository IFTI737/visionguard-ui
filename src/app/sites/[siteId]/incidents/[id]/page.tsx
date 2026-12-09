import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getCamera, getIncident, listZones } from "@/lib/api";
import { ago, clock, dateTime } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { RequirePermission, Can } from "@/components/ui/Can";
import { DemoAction, DialogButton } from "@/components/ui/Actions";
import { VideoWell, WALKWAY_BOXES } from "@/components/ui/VideoWell";
import { NoteBox } from "@/components/site/NoteBox";

export const metadata: Metadata = { title: "Incident" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.incidents.filter((i) => i.siteId === params.siteId).map(({ id }) => ({ id }));
}

export default async function IncidentPage({ params }: PageProps<"/sites/[siteId]/incidents/[id]">) {
  const { siteId, id } = await params;
  const inc = await getIncident(siteId, id);
  if (!inc) notFound();
  const cam = inc.cameraId ? await getCamera(siteId, inc.cameraId) : null;
  const zone = inc.zoneId ? (await listZones(siteId)).find((z) => z.id === inc.zoneId) : undefined;
  const base = `/sites/${siteId}`;
  const open = inc.status === "open" || inc.status === "acknowledged";

  return (
    <RequirePermission perm="incidents.view" backHref={base}>
      <PageHeader
        back={{ href: `${base}/incidents`, label: "Incidents" }}
        title={inc.title}
        meta={<><StatusBadge status={inc.status} /><SeverityBadge severity={inc.severity} /><span className="text-sm text-muted">{inc.id.toUpperCase()} · started {ago(inc.startedAt)}</span></>}
        actions={
          <Can perm="incidents.manage">
            {inc.status === "open" && <DemoAction variant="primary" label="Acknowledge" done="Acknowledged. Others were told you're on it." />}
            {open && <DemoAction label="Resolve" done="Incident resolved." />}
            {open && (
              <DialogButton variant="secondary" label="Mark false alarm" title="Mark as false alarm"
                description="This teaches VisionGuard. The reason goes to the detection feedback report."
                submit="Mark false alarm" done="Marked as false alarm. Thanks, this improves the rule."
                fields={[
                  { name: "reason", label: "Why was it wrong?", type: "select", options: ["Authorized person", "Wrong object", "Animal", "Light or shadow", "Rule too sensitive", "Other"] },
                  { name: "note", label: "Note (optional)", type: "textarea" },
                ]} />
            )}
            {!open && <DemoAction label="Reopen" done="Incident reopened." />}
            <DialogButton variant="ghost" label="Share" title="Share this incident"
              description="Anyone with the link can see this incident's snapshot and details for 7 days, without logging in."
              submit="Create link" done="Link copied: /share/incident/share-inc-1042" fields={[{ name: "days", label: "Link works for", type: "select", options: ["24 hours", "7 days", "30 days"], defaultValue: "7 days" }]} />
          </Can>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <figure>
            <VideoWell src={inc.snapshot} alt={`Snapshot of ${inc.title}`} name={cam?.name ?? "Camera"} sourceRef={cam?.sourceRef}
              time={clock(inc.startedAt)} live={false} label="SNAPSHOT" boxes={inc.snapshot.includes("person") ? WALKWAY_BOXES : []}
              zone={zone?.polygon} zoneAlert priority />
            <figcaption className="flex items-center justify-between border-x border-b border-line bg-paper px-4 py-2.5 text-sm">
              <span className="text-muted">Snapshot at {dateTime(inc.startedAt)}</span>
              <Can perm="recordings.view"><DemoAction size="sm" variant="ghost" label="Play 42 s clip" done="Clip opened (demo)." /></Can>
            </figcaption>
          </figure>

          <Panel title="Notes" description="Visible to everyone on this site.">
            <NoteBox notes={inc.notes} />
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          <Panel title={`Risk score ${inc.riskScore} of 100`} description="How the score was built. 50 or more alerts people; 80 or more starts phone calls.">
            <ul className="flex flex-col gap-2.5">
              {inc.reasons.map((r) => (
                <li key={r.text} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-ink-2">{r.text}</span>
                  <span className="font-medium tabular-nums text-ink">+{r.points}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-pale" role="img" aria-label={`Risk ${inc.riskScore} of 100`}>
              <div className={`h-full ${inc.riskScore >= 80 ? "bg-danger" : inc.riskScore >= 50 ? "bg-warn-fill" : "bg-brand"}`} style={{ width: `${inc.riskScore}%` }} />
            </div>
          </Panel>

          <Panel title="Details">
            <KeyValue rows={[
              ["Camera", cam?.name ?? "—"],
              ["Zone", zone?.name ?? "—"],
              ["Started", dateTime(inc.startedAt)],
              ["Last seen", dateTime(inc.lastSeenAt)],
              ["Handled by", inc.acknowledgedBy ?? "Nobody yet"],
              ...(inc.resolutionNote ? [["Outcome", inc.resolutionNote] as [string, string]] : []),
            ]} />
          </Panel>

          <Can perm="site.manage">
            <div className="flex justify-end">
              <DemoAction variant="ghost" label="Delete incident" confirm="Delete this incident and its snapshot? This can't be undone."
                done="Incident deleted." href={`${base}/incidents`} />
            </div>
          </Can>
        </div>
      </div>
    </RequirePermission>
  );
}
