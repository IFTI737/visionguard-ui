import Link from "next/link";
import type { Metadata } from "next";
import { getBilling, listInvoices } from "@/lib/api";
import { dateOnly, money } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/Badge";
import { Forbidden, RequirePermission } from "@/components/ui/Can";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Billing" };

function Usage({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  const pct = limit ? Math.min(100, (used / limit) * 100) : 10;
  return (
    <div>
      <div className="flex justify-between text-sm"><span className="text-ink-2">{label}</span><span className="tabular-nums text-ink">{used} of {limit ?? "unlimited"}</span></div>
      <div className="mt-1.5 h-2 rounded-full bg-pale"><div className={`h-full rounded-full ${pct >= 90 ? "bg-warn-fill" : "bg-brand"}`} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export default async function BillingPage({ params }: PageProps<"/sites/[siteId]/billing">) {
  const { siteId } = await params;
  const [b, invoices] = await Promise.all([getBilling(siteId), listInvoices(siteId)]);
  if (!b) return <Forbidden backHref={`/sites/${siteId}`} />;
  const base = `/sites/${siteId}/billing`;
  const monthly = b.plan.priceMinor + b.packs.reduce((sum, p) => sum + p.priceMinor, 0);
  const due = invoices.find((i) => i.status === "open");
  return (
    <RequirePermission perm="billing.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Billing" actions={<LinkButton href={`${base}/plan`} variant="secondary">Change plan or packs</LinkButton>} />
      {due && (
        <div className="mb-6 flex flex-col gap-3 rounded-panel bg-warn-tint px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink">Invoice {due.number} for {money(due.totalMinor)} is due on {dateOnly(due.dueAt)}.</p>
          <LinkButton size="sm" href={`${base}/invoices/${due.id}`}>Pay now</LinkButton>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`${b.plan.name} plan`} description={b.status === "trialing" ? `Free until ${dateOnly(b.currentPeriodEnd)}, then ${money(monthly)} a month.` : `${money(monthly)} a month. ${b.endsAtPeriodEnd ? "Ends" : "Renews"} on ${dateOnly(b.currentPeriodEnd)}.`}>
          <div className="flex flex-col gap-4">
            <Usage label="Cameras" used={b.usage.cameras} limit={b.plan.cameraLimit} />
            <Usage label="Members" used={b.usage.members} limit={b.plan.memberLimit} />
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <KeyValue rows={[
              ["Recordings kept", `${b.plan.retentionDays} days`],
              ["Pack slots", `${b.packs.filter((p) => !p.isDefault).length} of ${b.plan.packSlots} used`],
              ["Status", <StatusBadge key="s" status={b.status} />],
            ]} />
          </div>
        </Panel>
        <Panel title="Packs" description="Packs add rule templates for your kind of site." flush>
          <ul className="divide-y divide-line">
            {b.packs.map((pack) => (
              <li key={pack.itemId} className="flex items-start justify-between gap-4 px-4 py-3 sm:px-5">
                <span><span className="block font-medium text-ink">{pack.name}</span><span className="block text-sm text-muted">{pack.description}</span></span>
                <span className="text-sm tabular-nums text-ink">{pack.priceMinor ? money(pack.priceMinor) : "Included"}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <div className="mt-6"><Link href={`${base}/invoices`} className="text-sm font-medium text-brand hover:underline">See all invoices ({invoices.length})</Link></div>
    </RequirePermission>
  );
}
