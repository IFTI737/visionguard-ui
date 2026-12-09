import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getCamera, getModelAssignments, listAreas, listZones } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Can } from "@/components/ui/Can";
import { DemoAction, DialogButton } from "@/components/ui/Actions";
import { VideoWell, WALKWAY_BOXES } from "@/components/ui/VideoWell";

export const metadata: Metadata = { title: "Camera" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.cameras.filter((c) => c.siteId === params.siteId).map(({ cameraId }) => ({ cameraId }));
}

export default async function CameraPage({ params }: PageProps<"/sites/[siteId]/cameras/[cameraId]">) {
  const { siteId, cameraId } = await params;
  const cam = await getCamera(siteId, cameraId);
  if (!cam) notFound();
  const [zones, areas, models] = await Promise.all([listZones(siteId, cameraId), listAreas(siteId), getModelAssignments(cameraId)]);
  const base = `/sites/${siteId}`;
  const area = areas.find((a) => a.id === cam.areaId)?.name ?? "—";
  return (
    <>
      <PageHeader
        back={{ href: `${base}/cameras`, label: "Cameras" }}
        title={cam.name}
        meta={<><StatusBadge status={cam.status} /><span className="text-sm text-muted">{area}</span></>}
        actions={
          <Can perm="cameras.manage">
            <DialogButton variant="secondary" label="Edit" title="Edit camera" submit="Save changes" done="Camera saved."
              fields={[
                { name: "name", label: "Name", defaultValue: cam.name },
                { name: "area", label: "Area", type: "select", options: areas.map((a) => a.name), defaultValue: area },
                { name: "ref", label: "Camera address", defaultValue: cam.sourceRef },
                { name: "rec", label: "Recording", type: "select", options: ["Only around incidents", "Always", "Off"] },
              ]} />
            <DemoAction variant="ghost" label="Remove" confirm={`Remove ${cam.name}? Its zones and rules are removed too.`} done="Camera removed." href={`${base}/cameras`} />
          </Can>
        }
      />
      {cam.status === "tampered" && (
        <p role="alert" className="mb-6 rounded-panel border border-danger/30 bg-danger-tint px-4 py-3 text-sm text-danger">
          The picture is almost black and has no detail. Something may be covering the lens. Check the camera, then it will clear by itself.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <VideoWell src={cam.image} alt={`Live view of ${cam.name}`} name={cam.name} sourceRef={cam.sourceRef} time="14:00:12"
            live={cam.status === "online"} label={cam.status === "tampered" ? "BLOCKED" : undefined} boxes={cam.image.includes("person") ? WALKWAY_BOXES : []} zone={zones[0]?.polygon} priority />
          <Panel title="Zones" description="Parts of the picture that rules watch." actions={
            <Link href={`${base}/cameras/${cam.id}/zones`} className="text-sm font-medium text-brand hover:underline">Edit zones</Link>
          } flush>
            {zones.length === 0 ? (
              <p className="px-5 py-4 text-sm text-muted">No zones yet. Draw one to start getting alerts from this camera.</p>
            ) : (
              <ul className="divide-y divide-line">
                {zones.map((z) => (
                  <li key={z.id} className="flex items-center justify-between px-4 py-3 text-sm sm:px-5">
                    <span className="font-medium text-ink">{z.name}</span>
                    <Badge tone={z.kind === "restricted" ? "danger" : "neutral"}>{humanize(z.kind)}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
        <div className="flex flex-col gap-6">
          <Panel title="Camera">
            <KeyValue rows={[
              ["Address", <span key="a" className="font-mono text-[0.8125rem]">{cam.sourceRef}</span>],
              ["Source", cam.sourceKind === "rtsp" ? "CCTV / IP camera (RTSP)" : humanize(cam.sourceKind)],
              ["Recording", cam.recordingMode === "incident_only" ? "Around incidents" : humanize(cam.recordingMode)],
              ["Last seen", ago(cam.lastSeenAt)],
            ]} />
          </Panel>
          <Panel title="AI models on this camera" flush>
            <ul className="divide-y divide-line">
              {models.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm sm:px-5">
                  <span>
                    <span className="block font-medium text-ink">{m.model}</span>
                    <span className="block text-2xs text-muted">Checks every {m.intervalMs / 1000} s{m.conf ? ` · min confidence ${Math.round(m.conf * 100)}%` : ""}</span>
                  </span>
                  <Badge tone="success" dot>On</Badge>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
