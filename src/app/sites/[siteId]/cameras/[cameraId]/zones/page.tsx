import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getCamera, listZones } from "@/lib/api";
import { humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { RequirePermission, Can } from "@/components/ui/Can";
import { DemoAction, DialogButton } from "@/components/ui/Actions";
import { VideoWell } from "@/components/ui/VideoWell";

export const metadata: Metadata = { title: "Zones" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.cameras.filter((c) => c.siteId === params.siteId).map(({ cameraId }) => ({ cameraId }));
}

export default async function ZonesPage({ params }: PageProps<"/sites/[siteId]/cameras/[cameraId]/zones">) {
  const { siteId, cameraId } = await params;
  const cam = await getCamera(siteId, cameraId);
  if (!cam) notFound();
  const zones = await listZones(siteId, cameraId);
  return (
    <RequirePermission perm="zones.manage" backHref={`/sites/${siteId}`}>
      <PageHeader
        back={{ href: `/sites/${siteId}/cameras/${cameraId}`, label: cam.name }}
        title="Zones"
        description="Draw the parts of the picture that matter. A person's feet must be inside the zone to count."
        actions={
          <>
            <DialogButton label="Draw a zone" title="New zone" submit="Start drawing" done="Click on the picture to place points (the drawing tool from v1 plugs in here)."
              fields={[
                { name: "name", label: "Name", defaultValue: "Back door" },
                { name: "kind", label: "Type", type: "select", options: ["Restricted", "Entrance", "General", "Guard post"] },
                { name: "anchor", label: "Counts when", type: "select", options: ["Feet are inside", "Body centre is inside", "Any part overlaps"] },
              ]} />
            <DemoAction variant="secondary" label="Quick start" done="Added a full-frame zone with the 'Person in a restricted zone' rule." />
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <VideoWell src={cam.image} alt={`${cam.name} with its zones drawn`} name={cam.name} time="14:00:12" zone={zones[0]?.polygon} priority />
        <Panel title={`${zones.length} zone${zones.length === 1 ? "" : "s"}`} flush>
          <ul className="divide-y divide-line">
            {zones.map((z) => (
              <li key={z.id} className="flex flex-col gap-2 px-4 py-3.5 sm:px-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-ink">{z.name}</span>
                  <Badge tone={z.kind === "restricted" ? "danger" : "neutral"}>{humanize(z.kind)}</Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <DemoAction size="sm" variant="secondary" label="Edit points" done="Drag the points on the picture to reshape the zone." />
                  <Can perm="incidents.manage"><DemoAction size="sm" variant="ghost" label="Mute 1 hour" done={`${z.name} muted for 1 hour.`} /></Can>
                  <DemoAction size="sm" variant="ghost" label="Delete" confirm={`Delete ${z.name}? Its rules stop working.`} done="Zone deleted." />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </RequirePermission>
  );
}
