import type { Metadata } from "next";
import { getSite, listMembers } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequirePermission } from "@/components/ui/Can";
import { SiteSettingsForm } from "@/components/site/SiteSettingsForm";

export const metadata: Metadata = { title: "Site settings" };

export default async function SettingsPage({ params }: PageProps<"/sites/[siteId]/settings">) {
  const { siteId } = await params;
  const [site, members] = await Promise.all([getSite(siteId), listMembers(siteId)]);
  if (!site) return null;
  return (
    <RequirePermission perm="site.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Site settings" />
      <SiteSettingsForm site={{ name: site.name, address: site.address, kind: site.kind, sensitivity: site.sensitivity }}
        managers={members.filter((m) => m.role === "manager" && m.status === "active").map((m) => m.displayName)} />
    </RequirePermission>
  );
}
