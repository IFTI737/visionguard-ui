import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getRule, listCameras, listZones } from "@/lib/api";
import { dateTime, nowMs } from "@/lib/format";
import { RuleForm } from "@/components/site/RuleForm";
import { ActionButton } from "@/components/ui/Actions";
import { Badge, SeverityBadge } from "@/components/ui/Badge";
import { Can } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { muteRule } from "@/resources/rule/service/rule.actions";

export const metadata: Metadata = { title: "Rule" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.rules.filter((r) => r.siteId === params.siteId).map(({ ruleId }) => ({ ruleId }));
}

export default async function RulePage({ params }: PageProps<"/sites/[siteId]/rules/[ruleId]">) {
  const { siteId, ruleId } = await params;
  const [rule, zones, cameras] = await Promise.all([getRule(siteId, ruleId), listZones(siteId), listCameras(siteId)]);
  if (!rule) notFound();
  const camera = cameras.find((c) => c.id === rule.cameraId)?.name;
  const zone = zones.find((z) => z.id === rule.zoneId)?.name;
  const muted = rule.mutedUntil !== null && Date.parse(rule.mutedUntil) > nowMs();
  return (
    <>
      <PageHeader back={{ href: `/sites/${siteId}/rules`, label: "Rules" }} title={rule.name}
        meta={<><SeverityBadge severity={rule.severity} />{muted && <Badge tone="warn">Muted until {dateTime(rule.mutedUntil)}</Badge>}</>}
        actions={<Can perm="incidents.manage">
          {muted ? <ActionButton label="Unmute" done="The rule is on again." action={muteRule.bind(null, siteId, ruleId, 0)} /> : <ActionButton label="Mute 1 hour" done="Rule muted for 1 hour." action={muteRule.bind(null, siteId, ruleId, 60)} />}
        </Can>} />
      <Can perm="rules.manage" fallback={<p className="text-sm text-muted">You can see this rule. Only owners and managers can change it.</p>}>
        <RuleForm siteId={siteId} rule={rule} where={zone ? `${zone}${camera ? `, ${camera}` : ""}` : (camera ?? "Whole camera")} />
      </Can>
    </>
  );
}
