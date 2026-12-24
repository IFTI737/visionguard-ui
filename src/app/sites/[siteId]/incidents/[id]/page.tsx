import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getCamera, getClip, getIncident, listZones } from "@/lib/api";
import { ago, clock, dateTime } from "@/lib/format";
import { ClipButton } from "@/components/site/ClipButton";
import { IncidentLog } from "@/components/site/IncidentLog";
import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { Can, RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { KeyValue, Panel } from "@/components/ui/Panel";
import { riskColour } from "@/components/ui/RiskMeter";
import { VideoWell } from "@/components/ui/VideoWell";
import { acknowledgeIncident, deleteIncident, markFalseAlarm, reopenIncident, resolveIncident, shareIncident } from "@/resources/incident/service/incident.actions";

export const metadata: Metadata = { title: "Incident" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.incidents.filter((i) => i.siteId === params.siteId).map(({ id }) => ({ id }));
}

const REASONS = [
  { value: "authorized_person", label: "It was someone we know" }, { value: "wrong_object", label: "It wasn’t what the AI thought" }, { value: "animal", label: "It was an animal" },
  { value: "light_or_shadow", label: "Light or a shadow" }, { value: "rule_too_sensitive", label: "The rule is too strict" }, { value: "other", label: "Something else" },
];

export default async function IncidentPage({ params }: PageProps<"/sites/[siteId]/incidents/[id]">) {
  const { siteId, id } = await params;
  const incident = await getIncident(siteId, id);
  if (!incident) notFound();
  const [camera, zones, clip] = await Promise.all([incident.cameraId ? getCamera(siteId, incident.cameraId) : null, listZones(siteId), getClip(siteId, id)]);
  const zone = zones.find((z) => z.id === incident.zoneId);
  const base = `/sites/${siteId}`;
  const unfinished = incident.status === "open" || incident.status === "acknowledged";

  return (
    <RequirePermission perm="incidents.view" backHref={base}>
      <PageHeader back={{ href: `${base}/incidents`, label: "Incidents" }} title={incident.title}
        meta={<><StatusBadge status={incident.status} /><SeverityBadge severity={incident.severity} /><span className="text-sm text-muted">{incident.code}, started {ago(incident.startedAt).toLowerCase()}</span></>}
        actions={
          <Can perm="incidents.manage">
            {incident.status === "open" && <ActionButton variant="primary" label="I’m checking" done="Done. The others know you’re on it, and nobody will be called." action={acknowledgeIncident.bind(null, siteId, id)} />}
            {unfinished && (
              <DialogButton variant={incident.status === "open" ? "secondary" : "primary"} label="Resolve" title="Close this incident" submit="Resolve" done="Incident resolved." action={resolveIncident.bind(null, siteId, id)}
                fields={[{ name: "note", label: "What was it? (optional)", type: "textarea", placeholder: "Delivery rider, all fine" }]} />
            )}
            {unfinished && (
              <DialogButton variant="secondary" label="False alarm" title="Mark as a false alarm" description="VisionGuard learns from this: the rule gets a lower risk score next time." submit="Mark false alarm"
                done="Marked as a false alarm." action={markFalseAlarm.bind(null, siteId, id)}
                fields={[{ name: "reason", label: "What went wrong?", type: "select", options: REASONS }, { name: "note", label: "Note (optional)", type: "textarea" }]} />
            )}
            {!unfinished && <ActionButton label="Open again" done="Incident opened again." action={reopenIncident.bind(null, siteId, id)} />}
            <DialogButton variant="ghost" label="Share" title="Share this incident" description="For the police or a neighbour. They need no account." submit="Create link" action={shareIncident.bind(null, siteId, id)}
              fields={[{ name: "hours", label: "The link works for", type: "select", options: [{ value: "24", label: "24 hours" }, { value: "72", label: "3 days" }, { value: "168", label: "7 days" }], defaultValue: "24" }]} />
          </Can>
        } />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        <figure className="overflow-hidden rounded-panel border border-line bg-paper">
          <VideoWell src={incident.snapshot} alt={`Picture of: ${incident.title}`} name={camera?.name ?? "Camera"} sourceRef={camera?.sourceRef} time={clock(incident.startedAt)} live={false} label="SNAPSHOT"
            boxes={incident.boxes} zone={zone?.polygon} zoneAlert priority />
          <figcaption className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5 text-sm sm:px-5">
            <span className="text-muted">{incident.snapshot ? `Taken ${dateTime(incident.startedAt)}` : "The camera sent no picture for this incident."}</span>
            {clip && <Can perm="recordings.view"><ClipButton clip={clip} title={incident.title} /></Can>}
          </figcaption>
        </figure>

        <div className="flex flex-col gap-6">
          <Panel>
            <p className="flex items-baseline gap-2"><span className="font-wide text-4xl font-semibold text-ink tabular-nums">{incident.riskScore}</span><span className="text-sm text-muted">of 100 risk</span></p>
            <div className="mt-3 flex h-2 gap-[2px] overflow-hidden rounded-full bg-pale" role="img" aria-label={`Risk ${incident.riskScore} of 100`}>
              {incident.reasons.filter((r) => r.points > 0).map((r, i) => <span key={r.text} className={riskColour(incident.riskScore)} style={{ width: `${r.points}%`, opacity: 1 - i * 0.22 }} />)}
              {incident.reasons.length === 0 && <span className={riskColour(incident.riskScore)} style={{ width: `${incident.riskScore}%` }} />}
            </div>
            <ul className="mt-4 flex flex-col gap-2">
              {incident.reasons.map((r) => (
                <li key={r.text} className="flex items-baseline justify-between gap-4 text-sm"><span className="text-ink-2">{r.text}</span><span className="font-medium text-ink tabular-nums">{r.points > 0 ? `+${r.points}` : `−${-r.points}`}</span></li>
              ))}
            </ul>
            <p className="mt-4 text-2xs text-muted">From 50 the team gets an alert. From 80 the phone calls start at once.</p>
          </Panel>
          <Panel>
            <KeyValue rows={[
              ["Camera", camera?.name ?? "Deleted camera"], ["Zone", zone?.name ?? "The whole camera"], ["Started", dateTime(incident.startedAt)], ["Last seen", dateTime(incident.lastSeenAt)],
              ["Handled by", (incident.status !== "open" && incident.acknowledgedBy) || "Nobody yet"], ...(incident.resolutionNote && incident.status !== "open" ? [["Outcome", incident.resolutionNote] as [string, string]] : []),
            ]} />
          </Panel>
        </div>

        <Panel title="What happened">
          <IncidentLog siteId={siteId} incidentId={id} entries={incident.events.map((e) => ({ id: e.id, type: e.type, text: e.text, actor: e.actor, when: dateTime(e.at) }))} />
        </Panel>
      </div>
      <Can perm="site.manage">
        <div className="mt-8">
          <ActionButton variant="ghost" className="-ml-4 text-danger hover:bg-danger-tint hover:text-danger" label="Delete this incident" done="Incident deleted." action={deleteIncident.bind(null, siteId, id)}
            confirm={{ title: "Delete this incident?", body: "Its history and its place in the reports are deleted too. This can’t be undone.", button: "Delete incident" }} />
        </div>
      </Can>
    </RequirePermission>
  );
}
