import type { Metadata } from "next";
import { listAlerts } from "@/lib/api";
import { ago } from "@/lib/format";
import { DialogButton } from "@/components/ui/Actions";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { Can, RequirePermission } from "@/components/ui/Can";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { SEVERITY_OPTIONS } from "@/lib/options";
import { sendAlert } from "@/resources/alert/service/alert.actions";

export const metadata: Metadata = { title: "Alerts" };
const SOURCE = { system: "Automatic", manual: "Sent by a person", test: "Test" };

export default async function AlertsPage({ params }: PageProps<"/sites/[siteId]/alerts">) {
  const { siteId } = await params;
  const { items } = await listAlerts(siteId);
  return (
    <RequirePermission perm="alerts.receive" backHref={`/sites/${siteId}`}>
      <PageHeader title="Alerts" description="Every message that went out, and who answered. An alert nobody answers moves on: app, then Telegram, then a phone call."
        actions={
          <Can perm="alerts.send">
            <DialogButton label="Send an alert" title="Alert the team" description="For something you see yourself. It goes out the same way as an automatic alert." submit="Send alert" done="Alert sent." action={sendAlert.bind(null, siteId)}
              fields={[
                { name: "title", label: "What is happening?", required: true, minLength: 2, placeholder: "Unknown person at the back gate" },
                { name: "severity", label: "How serious?", type: "select", options: SEVERITY_OPTIONS, defaultValue: "high" },
                { name: "body", label: "More details (optional)", type: "textarea" },
              ]} />
          </Can>
        } />
      <Panel flush>
        <DataTable label="Alerts"
          filters={[{ label: "Waiting", value: "active" }, { label: "Seen", value: "acknowledged" }, { label: "Nobody answered", value: "exhausted" }, { label: "Cancelled", value: "cancelled" }]}
          columns={[{ header: "Alert" }, { header: "Severity" }, { header: "Status" }, { header: "Answered by" }, { header: "Sent", hideOnMobile: true }]}
          rows={items.map((a) => ({
            key: a.id, href: `/sites/${siteId}/alerts/${a.id}`, filter: a.status,
            cells: [
              <span key="t"><span className="block font-medium">{a.title}</span><span className="block text-2xs font-normal text-muted">{SOURCE[a.source]}</span></span>,
              <SeverityBadge key="s" severity={a.severity} />, <StatusBadge key="st" status={`alert_${a.status}`} />,
              <span key="b" className="text-ink-2">{a.acknowledgedBy ?? "–"}</span>, <span key="a" className="text-muted">{ago(a.createdAt)}</span>,
            ],
          }))}
          empty={<EmptyState title={items.length ? "None with this status" : "No alerts yet"} body={items.length ? "Pick another filter above." : "Send a test from Escalation to see how one arrives."} />} />
      </Panel>
    </RequirePermission>
  );
}
