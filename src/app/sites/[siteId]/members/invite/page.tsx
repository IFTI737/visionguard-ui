import type { Metadata } from "next";
import { listAreas } from "@/lib/api";
import { InviteForm } from "@/components/site/InviteForm";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Invite someone" };

export default async function InvitePage({ params }: PageProps<"/sites/[siteId]/members/invite">) {
  const { siteId } = await params;
  const areas = await listAreas(siteId);
  return (
    <RequirePermission perm="members.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/members`, label: "Members" }} title="Invite someone" description="They need a VisionGuard account with this email first. Then they get a code to join." />
      <InviteForm siteId={siteId} areas={areas.map((a) => ({ id: a.id, name: a.name }))} />
    </RequirePermission>
  );
}
