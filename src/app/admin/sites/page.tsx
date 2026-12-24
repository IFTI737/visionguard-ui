import type { Metadata } from "next";
import { listAdminSites } from "@/lib/api";
import { dateOnly, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Sites" };

export default async function AdminSitesPage() {
  const sites = await listAdminSites();
  return (
    <>
      <PageHeader title="Sites" description="Every customer site on VisionGuard." />
      <Panel flush>
        <DataTable label="Sites" empty={<EmptyState title="No sites here" body="Pick another filter above." />}
          filters={[{ label: "Active", value: "active" }, { label: "Suspended", value: "suspended" }]}
          columns={[{ header: "Site" }, { header: "Kind" }, { header: "Status" }, { header: "Since", hideOnMobile: true }]}
          rows={sites.map((s) => ({
            key: s.id, href: `/admin/sites/${s.id}`, filter: s.status,
            cells: [
              <span key="n" className="font-medium">{s.name}</span>,
              humanize(s.kind), <StatusBadge key="s" status={s.status} />, <span key="d" className="text-muted">{dateOnly(s.createdAt)}</span>,
            ],
          }))} />
      </Panel>
    </>
  );
}
