import type { Metadata } from "next";
import { listCameras, listIncidents, listMembers } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { SiteSearch } from "@/components/site/SiteSearch";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({ params }: PageProps<"/sites/[siteId]/search">) {
  const { siteId } = await params;
  const [{ items }, cams, members] = await Promise.all([listIncidents(siteId, undefined, 100), listCameras(siteId), listMembers(siteId)]);
  const base = `/sites/${siteId}`;
  const index = [
    ...items.map((i) => ({ kind: "Incident", label: i.title, sub: i.id.toUpperCase(), href: `${base}/incidents/${i.id}` })),
    ...cams.map((c) => ({ kind: "Camera", label: c.name, sub: c.sourceRef, href: `${base}/cameras/${c.id}` })),
    ...members.map((m) => ({ kind: "Member", label: m.displayName, sub: m.role, href: `${base}/members` })),
  ];
  return (
    <>
      <PageHeader title="Search" description="Find incidents, cameras and people at this site." />
      <SiteSearch index={index} />
    </>
  );
}
