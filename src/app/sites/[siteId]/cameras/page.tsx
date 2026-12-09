import type { Metadata } from "next";
import { getBilling, listAreas, listCameras } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { Can } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";
import { Thumb } from "@/components/site/Thumb";

export const metadata: Metadata = { title: "Cameras" };

export default async function CamerasPage({ params }: PageProps<"/sites/[siteId]/cameras">) {
  const { siteId } = await params;
  const [cams, areas, billing] = await Promise.all([listCameras(siteId), listAreas(siteId), getBilling(siteId)]);
  const areaName = (id: string) => areas.find((a) => a.id === id)?.name ?? "—";
  const limit = billing?.plan.cameraLimit ?? 0;
  return (
    <>
      <PageHeader
        title="Cameras"
        description={`${cams.length} of ${limit} cameras on your ${billing?.plan.name ?? ""} plan.`}
        actions={
          <Can perm="cameras.manage">
            <DialogButton label="Add camera" title="Add a camera"
              description="Use the camera's RTSP address. Your gateway must be on the same network."
              submit="Add camera" done="Camera added. It will show Online once the gateway connects."
              fields={[
                { name: "name", label: "Name", defaultValue: "Back gate" },
                { name: "area", label: "Area", type: "select", options: areas.map((a) => a.name) },
                { name: "ref", label: "Camera address", defaultValue: "192.168.0.65:554", hint: "IP and port, as printed on the DVR or camera box." },
                { name: "rec", label: "Recording", type: "select", options: ["Only around incidents", "Always", "Off"] },
              ]} />
          </Can>
        }
      />
      <Panel flush>
        <DataTable
          label="Cameras"
          filters={[{ label: "Online", value: "online" }, { label: "Needs attention", value: "attention" }]}
          columns={[{ header: "Camera" }, { header: "Area" }, { header: "Status" }, { header: "Recording", hideOnMobile: true }, { header: "Last seen", hideOnMobile: true }]}
          rows={cams.map((c) => ({
            key: c.id,
            href: `/sites/${siteId}/cameras/${c.id}`,
            filter: c.status === "online" ? "online" : "attention",
            cells: [
              <span key="n" className="flex items-center gap-3">
                <Thumb src={c.image} alt="" />
                <span><span className="block font-medium text-ink">{c.name}</span><span className="block font-mono text-2xs text-muted">{c.sourceRef}</span></span>
              </span>,
              areaName(c.areaId),
              <StatusBadge key="s" status={c.status} />,
              c.recordingMode === "incident_only" ? "Around incidents" : humanize(c.recordingMode),
              <span key="l" className="text-muted">{ago(c.lastSeenAt)}</span>,
            ],
          }))}
        />
      </Panel>
    </>
  );
}
