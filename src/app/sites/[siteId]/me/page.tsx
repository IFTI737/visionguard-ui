import type { Metadata } from "next";
import { getAccess, getSite } from "@/lib/api";
import { MyMembership } from "@/components/site/MyMembership";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "My alerts" };

export default async function MePage({ params }: PageProps<"/sites/[siteId]/me">) {
  const { siteId } = await params;
  const [site, access] = await Promise.all([getSite(siteId), getAccess(siteId)]);
  return (
    <>
      <PageHeader title="My alerts" description={`How ${site?.name} reaches you, and what you may do there.`} />
      <MyMembership siteId={siteId} notify={access.notify} />
    </>
  );
}
