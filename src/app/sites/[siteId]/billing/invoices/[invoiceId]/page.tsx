import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getInvoice, getSite } from "@/lib/api";
import { dateOnly, money } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Invoice" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.invoices.filter((i) => i.siteId === params.siteId).map(({ invoiceId }) => ({ invoiceId }));
}

export default async function InvoicePage({ params }: PageProps<"/sites/[siteId]/billing/invoices/[invoiceId]">) {
  const { siteId, invoiceId } = await params;
  const [inv, site] = await Promise.all([getInvoice(siteId, invoiceId), getSite(siteId)]);
  if (!inv) notFound();
  return (
    <RequirePermission perm="billing.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/billing/invoices`, label: "Invoices" }} title={inv.number}
        meta={<StatusBadge status={inv.status} />}
        actions={inv.status === "open" && (
          <DialogButton label={`Pay ${money(inv.totalMinor)}`} title="Pay invoice" description="Demo only. No money moves."
            submit="Pay with bKash (demo)" done={`${inv.number} paid. A receipt was emailed to you.`}
            fields={[{ name: "method", label: "Pay with", type: "select", options: ["bKash", "Nagad", "Card"] }]} />
        )} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="Items" flush>
          <table className="w-full text-sm">
            <caption className="sr-only">Invoice items</caption>
            <tbody>
              {inv.lines.map((l) => (
                <tr key={l.label} className="border-b border-line"><td className="px-5 py-3 text-ink-2">{l.label}</td><td className="px-5 py-3 text-right tabular-nums">{money(l.amountMinor)}</td></tr>
              ))}
              <tr><th scope="row" className="px-5 py-3 text-left font-semibold text-ink">Total</th><td className="px-5 py-3 text-right font-semibold tabular-nums">{money(inv.totalMinor)}</td></tr>
            </tbody>
          </table>
        </Panel>
        <Panel title="Details">
          <KeyValue rows={[
            ["Billed to", site?.name ?? "—"],
            ["Period", `${dateOnly(inv.periodStart)} to ${dateOnly(inv.periodEnd)}`],
            ["Issued", dateOnly(inv.issuedAt)],
            ["Due", dateOnly(inv.dueAt)],
            ["Paid", inv.paidAt ? dateOnly(inv.paidAt) : "Not yet"],
          ]} />
        </Panel>
      </div>
    </RequirePermission>
  );
}
