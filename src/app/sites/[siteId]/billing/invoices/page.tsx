import type { Metadata } from "next";
import { listInvoices } from "@/lib/api";
import { dateOnly, money } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { ActionButton } from "@/components/ui/Actions";
import { issueInvoice } from "@/resources/billing/service/billing.actions";

export const metadata: Metadata = { title: "Invoices" };

export default async function InvoicesPage({ params }: PageProps<"/sites/[siteId]/billing/invoices">) {
  const { siteId } = await params;
  const invoices = await listInvoices(siteId);
  return (
    <RequirePermission perm="billing.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/billing`, label: "Billing" }} title="Invoices"
        actions={<ActionButton label="Make this period’s invoice" done="Invoice made." action={issueInvoice.bind(null, siteId)} />} />
      <Panel flush>
        <DataTable label="Invoices" empty={<EmptyState title="No invoices yet" body="The first one is made at the end of your free trial." />}
          columns={[{ header: "Invoice" }, { header: "Period" }, { header: "Amount", className: "text-right" }, { header: "Status" }]}
          rows={invoices.map((i) => ({
            key: i.id,
            href: `/sites/${siteId}/billing/invoices/${i.id}`,
            cells: [
              <span key="n" className="font-medium">{i.number}</span>,
              `${dateOnly(i.periodStart)} to ${dateOnly(i.periodEnd)}`,
              <span key="a" className="tabular-nums">{money(i.totalMinor)}</span>,
              <StatusBadge key="s" status={i.status === "open" ? "unpaid" : i.status} />,
            ],
          }))} />
      </Panel>
    </RequirePermission>
  );
}
