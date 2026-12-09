import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getRule, getTemplates, listZones, listCameras } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Can } from "@/components/ui/Can";
import { DemoAction } from "@/components/ui/Actions";
import { SeverityBadge } from "@/components/ui/Badge";
import { RuleForm } from "@/components/site/RuleForm";

export const metadata: Metadata = { title: "Rule" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.rules.filter((r) => r.siteId === params.siteId).map(({ ruleId }) => ({ ruleId }));
}

export default async function RulePage({ params }: PageProps<"/sites/[siteId]/rules/[ruleId]">) {
  const { siteId, ruleId } = await params;
  const rule = await getRule(siteId, ruleId);
  if (!rule) notFound();
  const [templates, zones, cams] = await Promise.all([getTemplates(), listZones(siteId), listCameras(siteId)]);
  return (
    <>
      <PageHeader back={{ href: `/sites/${siteId}/rules`, label: "Rules" }} title={rule.name}
        meta={<SeverityBadge severity={rule.severity} />}
        actions={<Can perm="incidents.manage"><DemoAction label="Mute 1 hour" done="Rule muted for 1 hour." /></Can>} />
      <Can perm="rules.manage" fallback={<p className="text-sm text-muted">You can see this rule but only owners and managers can change it.</p>}>
        <RuleForm siteId={siteId}
          templates={templates.map((t) => ({ id: t.id, label: t.name }))}
          zones={zones.map((z) => ({ id: z.id, label: `${z.name} (${cams.find((c) => c.id === z.cameraId)?.name})` }))}
          initial={{ name: rule.name, templateId: rule.templateId, zoneId: rule.zoneId, severity: rule.severity, from: rule.schedule?.from, to: rule.schedule?.to, sustainS: rule.sustainS, cooldownS: rule.cooldownS, enabled: rule.enabled }} />
      </Can>
    </>
  );
}
