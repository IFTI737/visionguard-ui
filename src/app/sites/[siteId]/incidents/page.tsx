import type { Metadata } from "next";
import { listCameras, listIncidents } from "@/lib/api";
import { ago } from "@/lib/format";
import { DayStrip } from "@/components/site/DayStrip";
import { Thumb } from "@/components/site/Thumb";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { RiskMeter } from "@/components/ui/RiskMeter";

export const metadata: Metadata = { title: "Incidents" };

export default async function IncidentsPage({ params }: PageProps<"/sites/[siteId]/incidents">) {
  const { siteId } = await params;
  const [{ items, total }, cameras] = await Promise.all([listIncidents(siteId, undefined, 100), listCameras(siteId)]);
  const cameraName = (id: string | null) => cameras.find((c) => c.id === id)?.name ?? "Deleted camera";

  return (
    <RequirePermission perm="incidents.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Incidents" description="One event is one incident. A person who stays on the walkway for ten minutes is one line here, not fifty alerts." />
      {cameras.length > 0 && <div className="mb-6"><DayStrip siteId={siteId} cameras={cameras} incidents={items} /></div>}
      <Panel flush>
        <DataTable label="Incidents"
          note={total > items.length ? `Showing the newest ${items.length} of ${total}. Make an export to get them all.` : undefined}
          filters={[{ label: "Open", value: "open" }, { label: "Being checked", value: "acknowledged" }, { label: "Resolved", value: "resolved" }, { label: "False alarm", value: "false_alarm" }]}
          columns={[{ header: "Incident" }, { header: "Severity" }, { header: "Risk" }, { header: "Status" }, { header: "Started", hideOnMobile: true }]}
          rows={items.map((i) => ({
            key: i.id, href: `/sites/${siteId}/incidents/${i.id}`, filter: i.status,
            lead: <Thumb src={i.snapshot} alt="" w={80} />,
            cells: [
              <span key="t"><span className="block font-medium">{i.title}</span><span className="block text-2xs font-normal text-muted">{cameraName(i.cameraId)}, {i.code}</span></span>,
              <SeverityBadge key="s" severity={i.severity} />,
              <RiskMeter key="r" score={i.riskScore} />,
              <StatusBadge key="st" status={i.status} />,
              <span key="a" className="text-muted">{ago(i.startedAt)}</span>,
            ],
          }))}
          empty={<EmptyState title={items.length ? "None with this status" : "No incidents yet"} body={items.length ? "Pick another filter above." : "When a rule sees a problem in one of your zones, it appears here within seconds."} />} />
      </Panel>
    </RequirePermission>
  );
}
