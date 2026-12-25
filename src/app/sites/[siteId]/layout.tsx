import { notFound } from "next/navigation";
import { AppFrame } from "@/components/shell/AppFrame";
import { SuspendedSite } from "@/components/ui/States";
import { ViewerProvider } from "@/components/shell/ViewerProvider";
import { allIds, getAccess, getMe, getMySites, getSite, listAlerts, listCameras, listIncidents } from "@/lib/api";
import { isLive } from "@/lib/data-source";

export async function generateStaticParams() {
  return allIds.sites.map((siteId) => ({ siteId }));
}

export default async function SiteLayout({ children, params }: LayoutProps<"/sites/[siteId]">) {
  const { siteId } = await params;
  const site = await getSite(siteId);
  if (!site) notFound();
  if (site.status === "suspended") return <SuspendedSite name={site.name} />;
  const [sites, access, me, cameras, open, alerts] = await Promise.all([
    getMySites(), getAccess(siteId), getMe(), listCameras(siteId), listIncidents(siteId, "open"), listAlerts(siteId),
  ]);
  return (
    <ViewerProvider viewer={isLive ? { name: me.name, email: me.email, platformRole: me.role, siteRole: access.role, permissions: access.permissions, areas: access.areas } : null}>
      <AppFrame kind="site" siteId={siteId} sites={sites.map((s) => ({ id: s.id, name: s.name }))}
        state={{
          paused: site.mode === "paused", camerasOnline: cameras.filter((c) => c.status === "online").length, camerasTotal: cameras.length,
          openIncidents: open.total, waitingAlerts: alerts.items.filter((a) => a.status === "active").length,
        }}>
        {children}
      </AppFrame>
    </ViewerProvider>
  );
}
