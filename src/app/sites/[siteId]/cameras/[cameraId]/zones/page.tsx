import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getCamera, listZones } from "@/lib/api";
import { nowMs } from "@/lib/format";
import { ZoneBoard } from "@/components/site/ZoneBoard";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Zones" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.cameras.filter((c) => c.siteId === params.siteId).map(({ cameraId }) => ({ cameraId }));
}

export default async function ZonesPage({ params }: PageProps<"/sites/[siteId]/cameras/[cameraId]/zones">) {
  const { siteId, cameraId } = await params;
  const [camera, zones] = await Promise.all([getCamera(siteId, cameraId), listZones(siteId, cameraId)]);
  if (!camera) notFound();
  return (
    <RequirePermission perm="zones.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/cameras/${cameraId}`, label: camera.name }} title="Zones" description="Draw the parts of the picture that matter. Everything outside them is ignored." />
      <ZoneBoard siteId={siteId} cameraId={cameraId} cameraName={camera.name} image={camera.image} zones={zones} mutedNow={zones.filter((z) => z.mutedUntil && Date.parse(z.mutedUntil) > nowMs()).map((z) => z.id)} />
    </RequirePermission>
  );
}
