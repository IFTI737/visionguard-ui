import { notFound } from "next/navigation";
import { AppFrame } from "@/components/shell/AppFrame";
import { allIds, getMySites, getSite } from "@/lib/api";

export async function generateStaticParams() {
  return allIds.sites.map((siteId) => ({ siteId }));
}

export default async function SiteLayout({ children, params }: LayoutProps<"/sites/[siteId]">) {
  const { siteId } = await params;
  const site = await getSite(siteId);
  if (!site) notFound();
  const sites = (await getMySites()).map((s) => ({ id: s.id, name: s.name, mode: s.mode }));
  return (
    <AppFrame kind="site" siteId={siteId} sites={sites}>
      {children}
    </AppFrame>
  );
}
