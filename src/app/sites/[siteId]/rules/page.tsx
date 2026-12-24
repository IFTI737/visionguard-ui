import type { Metadata } from "next";
import { listCameras, listRules, listZones } from "@/lib/api";
import { nowMs } from "@/lib/format";
import { Badge, SeverityBadge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Can } from "@/components/ui/Can";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Rules" };

export default async function RulesPage({ params }: PageProps<"/sites/[siteId]/rules">) {
  const { siteId } = await params;
  const [rules, zones, cameras] = await Promise.all([listRules(siteId), listZones(siteId), listCameras(siteId)]);
  const muted = (until: string | null) => until !== null && Date.parse(until) > nowMs();
  return (
    <>
      <PageHeader title="Rules" description="A rule says what counts as a problem, where, and at what time." actions={<Can perm="rules.manage">{zones.length > 0 && <LinkButton href={`/sites/${siteId}/rules/new`}>New rule</LinkButton>}</Can>} />
      <Panel flush>
        <DataTable label="Rules" filters={[{ label: "Zones", value: "zone" }, { label: "Camera checks", value: "camera" }, { label: "Off", value: "off" }]}
          columns={[{ header: "Rule" }, { header: "Where" }, { header: "Severity" }, { header: "When", hideOnMobile: true }, { header: "State" }]}
          rows={rules.map((r) => ({
            key: r.id, href: `/sites/${siteId}/rules/${r.id}`, filter: !r.enabled ? "off" : r.zoneId ? "zone" : "camera",
            cells: [
              <span key="n"><span className="block font-medium">{r.name}</span><span className="block text-2xs font-normal text-muted">{r.watches}</span></span>,
              <span key="w"><span className="block">{zones.find((z) => z.id === r.zoneId)?.name ?? "Whole camera"}</span><span className="block text-2xs text-muted">{cameras.find((c) => c.id === r.cameraId)?.name}</span></span>,
              <SeverityBadge key="s" severity={r.severity} />, r.schedule ? `${r.schedule.from} to ${r.schedule.to}` : "Always",
              muted(r.mutedUntil) ? <Badge key="e" tone="warn">Muted</Badge> : <Badge key="e" tone={r.enabled ? "success" : "neutral"} dot>{r.enabled ? "On" : "Off"}</Badge>,
            ],
          }))}
          empty={<EmptyState title={rules.length ? "None here" : "No rules yet"} body={rules.length ? "Pick another filter above." : "Draw a zone on a camera first. The rules that fit it are added for you."} />} />
      </Panel>
    </>
  );
}
