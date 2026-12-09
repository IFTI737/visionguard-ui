import type { Metadata } from "next";
import { getTemplates, listZones, listCameras } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequirePermission } from "@/components/ui/Can";
import { RuleForm } from "@/components/site/RuleForm";

export const metadata: Metadata = { title: "New rule" };

export default async function NewRulePage({ params }: PageProps<"/sites/[siteId]/rules/new">) {
  const { siteId } = await params;
  const [templates, zones, cams] = await Promise.all([getTemplates(), listZones(siteId), listCameras(siteId)]);
  return (
    <RequirePermission perm="rules.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/rules`, label: "Rules" }} title="New rule" />
      <RuleForm siteId={siteId}
        templates={templates.map((t) => ({ id: t.id, label: t.name }))}
        zones={zones.map((z) => ({ id: z.id, label: `${z.name} (${cams.find((c) => c.id === z.cameraId)?.name})` }))} />
    </RequirePermission>
  );
}
