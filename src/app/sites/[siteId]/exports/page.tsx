import type { Metadata } from "next";
import { listExports } from "@/lib/api";
import { ago } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { DemoAction, DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Exports" };
const KIND = { incidents_csv: "Incidents (CSV)", alerts_csv: "Alerts (CSV)", zone_metrics_csv: "Zone people counts (CSV)" };

export default async function ExportsPage({ params }: PageProps<"/sites/[siteId]/exports">) {
  const { siteId } = await params;
  const rows = await listExports();
  return (
    <RequirePermission perm="reports.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Exports" description="Download your site's data as a spreadsheet. Large exports run in the background."
        actions={<DialogButton label="New export" title="Export data" submit="Start export" done="Export started. It will appear below when ready."
          fields={[
            { name: "kind", label: "What to export", type: "select", options: Object.values(KIND) },
            { name: "range", label: "Period", type: "select", options: ["Last 7 days", "Last 30 days", "This month"] },
          ]} />} />
      <Panel flush>
        <DataTable label="Exports"
          columns={[{ header: "Export" }, { header: "Status" }, { header: "Rows" }, { header: "Requested", hideOnMobile: true }, { header: "" }]}
          rows={rows.map((x) => ({
            key: x.id,
            cells: [
              <span key="k" className="font-medium text-ink">{KIND[x.kind]}</span>,
              <StatusBadge key="s" status={x.status} />,
              x.rows ?? "—",
              <span key="r" className="text-muted">{ago(x.requestedAt)}</span>,
              <span key="d" className="flex justify-end">{x.status === "done" && <DemoAction size="sm" variant="secondary" label="Download" done="Download started (demo)." />}</span>,
            ],
          }))} />
      </Panel>
    </RequirePermission>
  );
}
