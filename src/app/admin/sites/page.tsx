import type { Metadata } from "next";
import { listAdminSites } from "@/lib/api";
import { dateOnly, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Sites" };

export default async function AdminSitesPage() {
  const sites = await listAdminSites();
  return (
    <>
      <PageHeader title="Sites" description="Every customer site on VisionGuard." />
      <Panel flush>
        <DataTable label="Sites"
          filters={[{ label: "Active", value: "active" }, { label: "Suspended", value: "suspended" }]}
          columns={[{ header: "Site" }, { header: "Plan" }, { header: "Cameras" }, { header: "Status" }, { header: "Since", hideOnMobile: true }]}
          rows={sites.map((s) => ({
            key: s.id, href: `/admin/sites/${s.id}`, filter: s.status,
            cells: [
              <span key="n"><span className="block font-medium text-ink">{s.name}</span><span className="block text-2xs text-muted">{s.owner}</span></span>,
              humanize(s.plan), s.cameras, <StatusBadge key="s" status={s.status} />, <span key="d" className="text-muted">{dateOnly(s.createdAt)}</span>,
            ],
          }))} />
      </Panel>
    </>
  );
}
