import type { Metadata } from "next";
import { listAudit } from "@/lib/api";
import { dateTime } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { RequireAdmin } from "@/components/ui/Can";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditPage() {
  const rows = await listAudit();
  return (
    <RequireAdmin>
      <PageHeader title="Audit log" description="Who changed what. Entries can't be edited or deleted." />
      <Panel flush>
        <DataTable label="Audit log" empty={<EmptyState title="Nothing logged yet" body="Changes by staff and customers appear here." />} columns={[{ header: "When" }, { header: "Who" }, { header: "Action" }, { header: "On" }]}
          rows={rows.map((a) => ({ key: a.id, cells: [<span key="w" className="whitespace-nowrap text-muted">{dateTime(a.at)}</span>, a.actor, <span key="a" className="font-medium text-ink">{a.action}</span>, a.target] }))} />
      </Panel>
    </RequireAdmin>
  );
}
