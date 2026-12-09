import type { Metadata } from "next";
import { listCameras, listIncidents } from "@/lib/api";
import { ago } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, EmptyState } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { Thumb } from "@/components/site/Thumb";

export const metadata: Metadata = { title: "Incidents" };

export default async function IncidentsPage({ params }: PageProps<"/sites/[siteId]/incidents">) {
  const { siteId } = await params;
  const [{ items }, cams] = await Promise.all([listIncidents(siteId), listCameras(siteId)]);
  const camName = (id: string | null) => cams.find((c) => c.id === id)?.name ?? "—";

  return (
    <RequirePermission perm="incidents.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Incidents" description="Each incident groups the detections from one event, so one person on the walkway is one incident, not fifty alerts." />
      <Panel flush>
        <DataTable
          label="Incidents"
          filters={[
            { label: "Open", value: "open" },
            { label: "Acknowledged", value: "acknowledged" },
            { label: "Resolved", value: "resolved" },
            { label: "False alarm", value: "false_alarm" },
          ]}
          columns={[
            { header: "Incident" },
            { header: "Severity" },
            { header: "Risk", className: "text-right" },
            { header: "Status" },
            { header: "Started", hideOnMobile: true },
          ]}
          rows={items.map((i) => ({
            key: i.id,
            href: `/sites/${siteId}/incidents/${i.id}`,
            filter: i.status,
            cells: [
              <span key="t" className="flex items-center gap-3">
                <Thumb src={i.snapshot} alt="" />
                <span className="min-w-0">
                  <span className="block font-medium text-ink">{i.title}</span>
                  <span className="block text-2xs text-muted">{camName(i.cameraId)} · {i.id.toUpperCase()}</span>
                </span>
              </span>,
              <SeverityBadge key="s" severity={i.severity} />,
              <span key="r" className="font-medium tabular-nums">{i.riskScore}</span>,
              <StatusBadge key="st" status={i.status} />,
              <span key="a" className="text-muted">{ago(i.startedAt)}</span>,
            ],
          }))}
          empty={<EmptyState title="Nothing here" body="No incidents match this filter." />}
        />
      </Panel>
    </RequirePermission>
  );
}
