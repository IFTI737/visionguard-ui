import type { Metadata } from "next";
import { getBilling, getTemplates, listCameras, listZones } from "@/lib/api";
import { RuleForm } from "@/components/site/RuleForm";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "New rule" };

export default async function NewRulePage({ params }: PageProps<"/sites/[siteId]/rules/new">) {
  const { siteId } = await params;
  const [templates, zones, cameras, billing] = await Promise.all([getTemplates(), listZones(siteId), listCameras(siteId), getBilling(siteId)]);
  // Managers may not read billing, so they see every template and the backend says which pack is missing.
  const mine = billing ? templates.filter((t) => billing.packs.some((p) => p.code === t.packCode)) : templates;
  return (
    <RequirePermission perm="rules.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/rules`, label: "Rules" }} title="New rule" />
      <RuleForm siteId={siteId} templates={mine} zones={zones.map((z) => ({ id: z.id, label: `${z.name} (${cameras.find((c) => c.id === z.cameraId)?.name})` }))} />
    </RequirePermission>
  );
}
