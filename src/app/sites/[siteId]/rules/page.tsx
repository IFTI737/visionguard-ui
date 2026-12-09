import type { Metadata } from "next";
import { getTemplates, listCameras, listRules, listZones } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { Badge, SeverityBadge } from "@/components/ui/Badge";
import { Can } from "@/components/ui/Can";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Rules" };

export default async function RulesPage({ params }: PageProps<"/sites/[siteId]/rules">) {
  const { siteId } = await params;
  const [rules, zones, cams, templates] = await Promise.all([listRules(siteId), listZones(siteId), listCameras(siteId), getTemplates()]);
  return (
    <>
      <PageHeader
        title="Rules"
        description="A rule says what counts as a problem in a zone, and when. Each one is built from a template in your packs."
        actions={<Can perm="rules.manage"><LinkButton href={`/sites/${siteId}/rules/new`}>New rule</LinkButton></Can>}
      />
      <Panel flush>
        <DataTable
          label="Rules"
          filters={[{ label: "On", value: "on" }, { label: "Off", value: "off" }]}
          columns={[{ header: "Rule" }, { header: "Watches" }, { header: "Severity" }, { header: "Active hours", hideOnMobile: true }, { header: "State" }]}
          rows={rules.map((r) => ({
            key: r.id,
            href: `/sites/${siteId}/rules/${r.id}`,
            filter: r.enabled ? "on" : "off",
            cells: [
              <span key="n"><span className="block font-medium text-ink">{r.name}</span><span className="block text-2xs text-muted">{templates.find((t) => t.id === r.templateId)?.name}</span></span>,
              <span key="w"><span className="block">{zones.find((z) => z.id === r.zoneId)?.name}</span><span className="block text-2xs text-muted">{cams.find((c) => c.id === r.cameraId)?.name}</span></span>,
              <SeverityBadge key="s" severity={r.severity} />,
              r.schedule ? `${r.schedule.from} to ${r.schedule.to}` : "All day",
              r.enabled ? <Badge key="e" tone="success" dot>On</Badge> : <Badge key="e">Off</Badge>,
            ],
          }))}
        />
      </Panel>
    </>
  );
}
