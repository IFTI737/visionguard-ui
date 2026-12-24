import { Suspense } from "react";
import type { Metadata } from "next";
import { getAccess, listCameras, listIncidents, listMembers, listZones } from "@/lib/api";
import { ago } from "@/lib/format";
import { SiteSearch } from "@/components/site/SiteSearch";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({ params }: PageProps<"/sites/[siteId]/search">) {
  const { siteId } = await params;
  const [{ items }, cameras, zones, access] = await Promise.all([listIncidents(siteId, undefined, 100), listCameras(siteId), listZones(siteId), getAccess(siteId)]);
  const members = access.permissions.includes("members.manage") ? await listMembers(siteId) : [];
  const base = `/sites/${siteId}`;
  const index = [
    ...cameras.map((c) => ({ kind: "Camera", label: c.name, sub: c.sourceRef ?? "", href: `${base}/cameras/${c.id}` })),
    ...zones.map((z) => ({ kind: "Zone", label: z.name, sub: cameras.find((c) => c.id === z.cameraId)?.name ?? "", href: `${base}/cameras/${z.cameraId}/zones` })),
    ...items.map((i) => ({ kind: "Incident", label: i.title, sub: `${i.code}, ${ago(i.startedAt).toLowerCase()}`, href: `${base}/incidents/${i.id}` })),
    ...members.map((m) => ({ kind: "Person", label: m.displayName, sub: m.role, href: `${base}/members` })),
  ];
  return (
    <>
      <PageHeader title="Search" description="Cameras, zones, people and the newest 100 incidents of this site." />
      <Suspense><SiteSearch index={index} /></Suspense>
    </>
  );
}
