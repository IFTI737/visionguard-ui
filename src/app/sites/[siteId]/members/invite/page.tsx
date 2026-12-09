import type { Metadata } from "next";
import { listAreas } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequirePermission } from "@/components/ui/Can";
import { InviteForm } from "@/components/site/InviteForm";

export const metadata: Metadata = { title: "Invite someone" };

export default async function InvitePage({ params }: PageProps<"/sites/[siteId]/members/invite">) {
  const { siteId } = await params;
  const areas = await listAreas(siteId);
  return (
    <RequirePermission perm="members.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/members`, label: "Members" }} title="Invite someone"
        description="They get an email with a link. Until they accept, they show as Invited." />
      <InviteForm siteId={siteId} areas={areas.map((a) => ({ id: a.id, name: a.name }))} />
    </RequirePermission>
  );
}
