import type { Metadata } from "next";
import { listDevices } from "@/lib/api";
import { isLive } from "@/lib/data-source";
import { ago } from "@/lib/format";
import { DEVICE_KINDS } from "@/lib/options";
import { GatewayDemo } from "@/components/live/GatewayDemo";
import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { createDevice, newDeviceKey, newPairingCode, removeDevice } from "@/resources/device/service/device.actions";

export const metadata: Metadata = { title: "Devices" };

export default async function DevicesPage({ params }: PageProps<"/sites/[siteId]/devices">) {
  const { siteId } = await params;
  const devices = await listDevices(siteId);
  return (
    <RequirePermission perm="cameras.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Devices" description="The box on your network that reads the cameras and runs the AI. A Raspberry Pi, a small PC or an old phone works."
        actions={<DialogButton label="Add device" title="Add a device" submit="Get a pairing code" action={createDevice.bind(null, siteId)}
          fields={[{ name: "name", label: "Name", required: true, minLength: 2, placeholder: "Home gateway" }, { name: "kind", label: "What is it?", type: "select", options: [{ value: "gateway", label: "Raspberry Pi or small PC" }, { value: "browser", label: "Phone or browser" }, ...(isLive ? [{ value: "simulator", label: "Simulator (for testing)" }] : [])] }]} />} />
      {!isLive && <GatewayDemo liveHref={`/sites/${siteId}/live`} />}
      <Panel flush>
        <DataTable label="Devices" columns={[{ header: "Device" }, { header: "Status" }, { header: "Cameras" }, { header: "Last seen", hideOnMobile: true }, { header: "" }]}
          empty={<EmptyState title="No devices yet" body="Add one, type the pairing code on it, and then add your cameras." />}
          rows={devices.map((d) => ({
            key: d.id,
            cells: [
              <span key="n"><span className="block font-medium">{d.name}</span><span className="block text-2xs text-muted">{[DEVICE_KINDS[d.kind], d.swVersion && `version ${d.swVersion}`, d.lastIp].filter(Boolean).join(", ")}</span></span>,
              <StatusBadge key="s" status={d.status} />, d.cameraCount, <span key="l" className="text-muted">{ago(d.lastSeenAt)}</span>,
              <span key="a" className="flex justify-end gap-1">
                <ActionButton size="sm" variant="ghost" label="Pairing code" action={newPairingCode.bind(null, siteId, d.id)} />
                <ActionButton size="sm" variant="ghost" label="New key" action={newDeviceKey.bind(null, siteId, d.id)} />
                <ActionButton size="sm" variant="ghost" label="Remove" done="Device removed." action={removeDevice.bind(null, siteId, d.id)} confirm={{ title: `Remove ${d.name}?`, body: d.cameraCount ? `Its ${d.cameraCount} camera${d.cameraCount === 1 ? "" : "s"} will stop sending pictures until you connect them to another device.` : "It can no longer connect to this site.", button: "Remove device" }} />
              </span>,
            ],
          }))} />
      </Panel>
    </RequirePermission>
  );
}
