import type { Metadata } from "next";
import { getSite, listMembers } from "@/lib/api";
import { SiteSettingsForm } from "@/components/site/SiteSettingsForm";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Site settings" };

export default async function SettingsPage({ params }: PageProps<"/sites/[siteId]/settings">) {
  const { siteId } = await params;
  const [site, members] = await Promise.all([getSite(siteId), listMembers(siteId)]);
  if (!site) return null;
  return (
    <RequirePermission perm="site.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Site settings" />
      <SiteSettingsForm site={site} heirs={members.filter((m) => m.userId && m.role !== "owner" && m.status === "active").map((m) => ({ value: m.id, label: m.displayName }))} />
    </RequirePermission>
  );
}
