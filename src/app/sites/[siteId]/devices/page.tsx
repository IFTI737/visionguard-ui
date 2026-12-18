import type { Metadata } from "next";
import { listDevices } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { DemoAction, DialogButton } from "@/components/ui/Actions";
import { GatewayDemo } from "@/components/live/GatewayDemo";

export const metadata: Metadata = { title: "Devices" };

export default async function DevicesPage({ params }: PageProps<"/sites/[siteId]/devices">) {
  const { siteId } = await params;
  const devices = await listDevices(siteId);
  return (
    <RequirePermission perm="cameras.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Devices" description="The box on your network that reads the cameras and runs the AI. A Raspberry Pi or an old phone works."
        actions={<DialogButton label="Add device" title="Add a device" submit="Add and get pairing code" done="Device added. Pairing code: 482-913 (valid 10 minutes)."
          fields={[{ name: "name", label: "Name", defaultValue: "Shop gateway" }, { name: "kind", label: "Type", type: "select", options: ["Gateway (Raspberry Pi, mini PC)", "Phone or browser"] }]} />} />
      <GatewayDemo liveHref={`/sites/${siteId}/live`} />
      <Panel flush>
        <DataTable label="Devices"
          columns={[{ header: "Device" }, { header: "Status" }, { header: "Cameras" }, { header: "Last seen", hideOnMobile: true }, { header: "" }]}
          rows={devices.map((d) => ({
            key: d.id,
            cells: [
              <span key="n"><span className="block font-medium text-ink">{d.name}</span><span className="block text-2xs text-muted">{humanize(d.kind)}{d.swVersion && ` · v${d.swVersion}`}{d.lastIp && ` · ${d.lastIp}`}</span></span>,
              <StatusBadge key="s" status={d.status} />,
              d.cameraCount,
              <span key="l" className="text-muted">{ago(d.lastSeenAt)}</span>,
              <span key="a" className="flex justify-end gap-1">
                <DemoAction size="sm" variant="ghost" label="Pairing code" done="New pairing code: 731-204 (valid 10 minutes)." />
                <DemoAction size="sm" variant="ghost" label="New key" done="New device key issued. The old key stops working in 5 minutes." />
              </span>,
            ],
          }))} />
      </Panel>
    </RequirePermission>
  );
}
