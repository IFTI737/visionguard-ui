import type { Metadata } from "next";
import { getBilling, listAreas, listCameras, listDevices, getAccess } from "@/lib/api";
import { ago } from "@/lib/format";
import { DEVICE_KINDS, RECORDING_OPTIONS, recordingLabel } from "@/lib/options";
import { Thumb } from "@/components/site/Thumb";
import { DialogButton } from "@/components/ui/Actions";
import { StatusBadge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Can } from "@/components/ui/Can";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { createCamera } from "@/resources/camera/service/camera.actions";

export const metadata: Metadata = { title: "Cameras" };

export default async function CamerasPage({ params }: PageProps<"/sites/[siteId]/cameras">) {
  const { siteId } = await params;
  const [cameras, areas, billing, access] = await Promise.all([listCameras(siteId), listAreas(siteId), getBilling(siteId), getAccess(siteId)]);
  const devices = access.permissions.includes("cameras.manage") ? await listDevices(siteId) : [];
  return (
    <>
      <PageHeader title="Cameras" description={billing ? `${cameras.length} of ${billing.plan.cameraLimit} cameras on your ${billing.plan.name} plan.` : `${cameras.length} camera${cameras.length === 1 ? "" : "s"} on this site.`}
        actions={
          <Can perm="cameras.manage">
            {devices.length === 0 ? <LinkButton href={`/sites/${siteId}/devices`}>Add a device first</LinkButton> : (
              <DialogButton label="Add camera" title="Add a camera" submit="Add camera" done="Camera added." action={createCamera.bind(null, siteId)}
                fields={[
                  { name: "name", label: "Name", required: true, minLength: 2, placeholder: "Back gate" },
                  { name: "areaId", label: "Area", type: "select", options: areas.map((a) => ({ value: a.id, label: a.name })) },
                  { name: "device", label: "Read by", type: "select", options: devices.map((d) => ({ value: `${d.id}|${d.kind}`, label: `${d.name} (${DEVICE_KINDS[d.kind]})` })), hint: "The device must be on the same network as the camera." },
                  { name: "sourceRef", label: "Camera address", placeholder: "rtsp://192.168.0.65:554/stream1", hint: "Printed on the DVR or the camera box. Leave empty for a phone." },
                  { name: "recordingMode", label: "Recording", type: "select", options: RECORDING_OPTIONS },
                ]} />
            )}
          </Can>
        } />
      <Panel flush>
        <DataTable label="Cameras" filters={[{ label: "Online", value: "online" }, { label: "Needs attention", value: "attention" }]}
          columns={[{ header: "Camera" }, { header: "Area" }, { header: "Status" }, { header: "Recording", hideOnMobile: true }, { header: "Last seen", hideOnMobile: true }]}
          rows={cameras.map((c) => ({
            key: c.id, href: `/sites/${siteId}/cameras/${c.id}`, filter: c.status === "online" ? "online" : "attention", lead: <Thumb src={c.image} alt="" w={80} />,
            cells: [
              <span key="n"><span className="block font-medium">{c.name}</span>{c.sourceRef && <span className="block font-mono text-2xs font-normal text-muted">{c.sourceRef}</span>}</span>,
              areas.find((a) => a.id === c.areaId)?.name ?? "–", <StatusBadge key="s" status={c.status} />, recordingLabel(c.recordingMode), <span key="l" className="text-muted">{ago(c.lastSeenAt)}</span>,
            ],
          }))}
          empty={<EmptyState title={cameras.length ? "None here" : "No cameras yet"} body={cameras.length ? "Pick another filter above." : "First add the device that reads your cameras, then add each camera."} />} />
      </Panel>
    </>
  );
}
