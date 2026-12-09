import type { Metadata } from "next";
import { listInvoices } from "@/lib/api";
import { dateOnly, money } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { DemoAction } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Invoices" };

export default async function InvoicesPage({ params }: PageProps<"/sites/[siteId]/billing/invoices">) {
  const { siteId } = await params;
  const invoices = await listInvoices(siteId);
  return (
    <RequirePermission perm="billing.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/billing`, label: "Billing" }} title="Invoices"
        actions={<DemoAction label="Issue invoice now" done="Invoice issued for the current period." />} />
      <Panel flush>
        <DataTable label="Invoices"
          columns={[{ header: "Invoice" }, { header: "Period" }, { header: "Amount", className: "text-right" }, { header: "Status" }]}
          rows={invoices.map((i) => ({
            key: i.id,
            href: `/sites/${siteId}/billing/invoices/${i.id}`,
            cells: [
              <span key="n" className="font-medium text-ink">{i.number}</span>,
              `${dateOnly(i.periodStart)} to ${dateOnly(i.periodEnd)}`,
              <span key="a" className="tabular-nums">{money(i.totalMinor)}</span>,
              <StatusBadge key="s" status={i.status} />,
            ],
          }))} />
      </Panel>
    </RequirePermission>
  );
}
