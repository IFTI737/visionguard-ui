import type { Metadata } from "next";
import { getSite } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { MyMembership } from "@/components/site/MyMembership";

export const metadata: Metadata = { title: "My membership" };

export default async function MePage({ params }: PageProps<"/sites/[siteId]/me">) {
  const { siteId } = await params;
  const site = await getSite(siteId);
  return (
    <>
      <PageHeader title="My membership" description={`Your role and alert settings at ${site?.name}.`} />
      <MyMembership />
    </>
  );
}
