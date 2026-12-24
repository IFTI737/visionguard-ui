import type { Metadata } from "next";
import { listExports } from "@/lib/api";
import { ago, dateOnly } from "@/lib/format";
import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { createExport, downloadExport } from "@/resources/report/service/report.actions";

export const metadata: Metadata = { title: "Exports" };
const KIND = { incidents: "Incidents", alerts: "Alerts" };

export default async function ExportsPage({ params }: PageProps<"/sites/[siteId]/exports">) {
  const { siteId } = await params;
  const rows = await listExports(siteId);
  return (
    <RequirePermission perm="reports.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Exports" description="Your data as a spreadsheet (CSV). Opens in Excel and Google Sheets."
        actions={<DialogButton label="New export" title="Export data" submit="Make the file" done="Making your file. It appears below when it is ready." action={createExport.bind(null, siteId)}
          fields={[{ name: "reportType", label: "What?", type: "select", options: Object.entries(KIND).map(([value, label]) => ({ value, label })) }, { name: "days", label: "From when?", type: "select", options: [{ value: "7", label: "The last 7 days" }, { value: "30", label: "The last 30 days" }, { value: "90", label: "The last 90 days" }], defaultValue: "30" }]} />} />
      <Panel flush>
        <DataTable label="Exports" columns={[{ header: "File" }, { header: "Status" }, { header: "Asked for", hideOnMobile: true }, { header: "Kept until", hideOnMobile: true }, { header: "" }]} empty={<EmptyState title="No files yet" body="Make one to keep, print or send to somebody." />}
          rows={rows.map((x) => ({
            key: x.id,
            cells: [
              <span key="k" className="font-medium">{KIND[x.reportType]}</span>, <StatusBadge key="s" status={x.status} />, <span key="r" className="text-muted">{ago(x.requestedAt)}</span>, <span key="e" className="text-muted">{x.expiresAt ? dateOnly(x.expiresAt) : "–"}</span>,
              x.status === "ready" ? <span key="d" className="flex justify-end"><ActionButton size="sm" label="Download" done="Your download is starting." action={downloadExport.bind(null, siteId, x.id)} /></span> : null,
            ],
          }))} />
      </Panel>
    </RequirePermission>
  );
}
