import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getCamera, getModelAssignments, listAreas, listIncidents, listZones } from "@/lib/api";
import { cameraProblem, feed } from "@/lib/feed";
import { ago } from "@/lib/format";
import { RECORDING_OPTIONS, recordingLabel } from "@/lib/options";
import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Can } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { KeyValue, Panel } from "@/components/ui/Panel";
import { VideoWell } from "@/components/ui/VideoWell";
import { removeCamera, updateCamera } from "@/resources/camera/service/camera.actions";

export const metadata: Metadata = { title: "Camera" };
const SOURCE = { rtsp: "CCTV or IP camera", browser: "Phone or browser", simulator: "Simulator" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.cameras.filter((c) => c.siteId === params.siteId).map(({ cameraId }) => ({ cameraId }));
}

export default async function CameraPage({ params }: PageProps<"/sites/[siteId]/cameras/[cameraId]">) {
  const { siteId, cameraId } = await params;
  const camera = await getCamera(siteId, cameraId);
  if (!camera) notFound();
  const [zones, areas, models, incidents] = await Promise.all([listZones(siteId, cameraId), listAreas(siteId), getModelAssignments(siteId, cameraId), listIncidents(siteId, undefined, 100)]);
  const base = `/sites/${siteId}`;
  const recent = incidents.items.filter((i) => i.cameraId === cameraId).slice(0, 4);
  return (
    <>
      <PageHeader back={{ href: `${base}/cameras`, label: "Cameras" }} title={camera.name}
        meta={<><StatusBadge status={camera.status} /><span className="text-sm text-muted">{areas.find((a) => a.id === camera.areaId)?.name}</span></>}
        actions={
          <Can perm="cameras.manage">
            <DialogButton variant="secondary" label="Edit" title="Edit the camera" submit="Save" done="Camera saved." action={updateCamera.bind(null, siteId, cameraId)}
              fields={[
                { name: "name", label: "Name", defaultValue: camera.name, required: true, minLength: 2 },
                { name: "areaId", label: "Area", type: "select", options: areas.map((a) => ({ value: a.id, label: a.name })), defaultValue: camera.areaId },
                { name: "recordingMode", label: "Recording", type: "select", options: RECORDING_OPTIONS, defaultValue: camera.recordingMode },
              ]} />
            <ActionButton variant="ghost" label="Remove" done="Camera removed." action={removeCamera.bind(null, siteId, cameraId)} confirm={{ title: `Remove ${camera.name}?`, body: "Its zones and rules are removed too. Old incidents and pictures stay.", button: "Remove camera" }} />
          </Can>
        } />
      {camera.status !== "online" && <p role="alert" className="mb-6 rounded-panel bg-danger-tint px-4 py-3 text-sm text-danger">{cameraProblem(camera)}</p>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        <div className="overflow-hidden rounded-panel border border-line bg-paper">
          <VideoWell {...feed(camera)} zone={zones[0]?.polygon} priority />
          <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 sm:px-5">
            <span className="text-sm text-muted">{zones.length ? zones.map((z) => z.name).join(", ") : "No zones yet, so this camera never alerts."}</span>
            <Can perm="zones.manage"><LinkButton size="sm" variant={zones.length ? "secondary" : "primary"} href={`${base}/cameras/${cameraId}/zones`}>{zones.length ? "Change zones" : "Draw a zone"}</LinkButton></Can>
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <Panel>
            <KeyValue rows={[
              ["Kind", SOURCE[camera.sourceKind]], ...(camera.sourceRef ? [["Address", <span key="a" className="font-mono text-[0.8125rem] break-all">{camera.sourceRef}</span>] as [string, React.ReactNode]] : []),
              ["Recording", recordingLabel(camera.recordingMode)], ["Last seen", ago(camera.lastSeenAt)],
            ]} />
          </Panel>
          <Can perm="cameras.manage"><Panel title="What the AI looks for" flush>
            <ul className="divide-y divide-line">
              {models.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm sm:px-5">
                  <span><span className="block font-medium text-ink">{m.name}</span><span className="block text-2xs text-muted">Every {m.intervalMs / 1000} s, when at least {Math.round(m.conf * 100)}% sure</span></span>
                  <Badge tone={m.enabled ? "success" : "neutral"} dot>{m.enabled ? "On" : "Off"}</Badge>
                </li>
              ))}
              {models.length === 0 && <li className="px-5 py-4 text-sm text-muted">No model is set for this camera.</li>}
            </ul>
          </Panel></Can>
        </div>
        {recent.length > 0 && (
          <Panel title="Latest incidents here" flush>
            <ul className="divide-y divide-line">
              {recent.map((i) => (
                <li key={i.id}><Link href={`${base}/incidents/${i.id}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:text-brand sm:px-5"><span className="truncate font-medium">{i.title}</span><span className="flex shrink-0 items-center gap-4"><StatusBadge status={i.status} /><span className="hidden text-muted sm:inline">{ago(i.startedAt)}</span></span></Link></li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </>
  );
}
