import type { Metadata } from "next";
import { listAlerts } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, EmptyState } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { Badge, SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { RequirePermission, Can } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Alerts" };

export default async function AlertsPage({ params }: PageProps<"/sites/[siteId]/alerts">) {
  const { siteId } = await params;
  const { items } = await listAlerts(siteId);
  return (
    <RequirePermission perm="alerts.receive" backHref={`/sites/${siteId}`}>
      <PageHeader
        title="Alerts"
        description="Every message VisionGuard sent, and who saw it. Unanswered alerts move to the next step: app, then Telegram, then a phone call."
        actions={
          <Can perm="alerts.send">
            <DialogButton label="Send an alert" title="Send an alert to the team"
              description="Use this when you see something yourself. It follows the same escalation as automatic alerts."
              submit="Send alert" done="Alert sent to everyone who receives alerts."
              fields={[
                { name: "title", label: "What's happening?", defaultValue: "Unknown person at the back gate" },
                { name: "severity", label: "How urgent?", type: "select", options: ["Low", "Medium", "High", "Critical"], defaultValue: "High" },
                { name: "body", label: "Details (optional)", type: "textarea" },
              ]} />
          </Can>
        }
      />
      <Panel flush>
        <DataTable
          label="Alerts"
          filters={[{ label: "Waiting", value: "active" }, { label: "Acknowledged", value: "acknowledged" }, { label: "Cancelled", value: "cancelled" }]}
          columns={[{ header: "Alert" }, { header: "Severity" }, { header: "Status" }, { header: "Step" }, { header: "Sent", hideOnMobile: true }]}
          rows={items.map((a) => ({
            key: a.id,
            href: `/sites/${siteId}/alerts/${a.id}`,
            filter: a.status,
            cells: [
              <span key="t" className="block">
                <span className="block font-medium text-ink">{a.title}</span>
                <span className="block text-2xs text-muted">{a.source === "manual" ? "Sent by a person" : "Automatic"}{a.acknowledgedVia && ` · seen via ${humanize(a.acknowledgedVia)}`}</span>
              </span>,
              <SeverityBadge key="s" severity={a.severity} />,
              <StatusBadge key="st" status={a.status} />,
              <Badge key="p">{a.currentStep === 1 ? "1 · App & Telegram" : "2 · Phone call"}</Badge>,
              <span key="a" className="text-muted">{ago(a.createdAt)}</span>,
            ],
          }))}
          empty={<EmptyState title="No alerts" body="Nothing matches this filter." />}
        />
      </Panel>
    </RequirePermission>
  );
}
