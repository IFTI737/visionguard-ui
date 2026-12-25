import type { Metadata } from "next";
import { getBilling, getPacks, getPlans } from "@/lib/api";
import { dateOnly, money } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { ActionButton } from "@/components/ui/Actions";
import { addPack, cancelSubscription, changePlan, removePack } from "@/resources/billing/service/billing.actions";

export const metadata: Metadata = { title: "Plan and packs" };

export default async function PlanPage({ params }: PageProps<"/sites/[siteId]/billing/plan">) {
  const { siteId } = await params;
  const [b, plans, packs] = await Promise.all([getBilling(siteId), getPlans(), getPacks()]);
  const bought = (code: string) => b?.packs.find((p) => p.code === code);
  return (
    <RequirePermission perm="billing.manage" backHref={`/sites/${siteId}`}>
      <PageHeader back={{ href: `/sites/${siteId}/billing`, label: "Billing" }} title="Plan and packs" description="Changes apply at once." />
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const current = b?.plan.code === p.code;
          return (
            <div key={p.code} className={`flex flex-col rounded-panel border bg-paper p-5 ${current ? "border-brand ring-1 ring-brand" : "border-line"}`}>
              <div className="flex items-center justify-between"><h2 className="font-wide text-lg font-semibold text-ink">{p.name}</h2>{current && <Badge tone="brand">Current</Badge>}</div>
              <p className="mt-2"><span className="font-wide text-3xl font-semibold text-ink">{money(p.priceMinor)}</span><span className="text-sm text-muted"> a month</span></p>
              <ul className="mt-4 flex flex-1 flex-col gap-1.5 text-sm text-ink-2">
                <li>Up to {p.cameraLimit} cameras</li>
                <li>{p.memberLimit ? `Up to ${p.memberLimit} members` : "Unlimited members"}</li>
                <li>{p.packSlots ? `${p.packSlots} extra pack${p.packSlots > 1 ? "s" : ""}` : "Core pack only"}</li>
                <li>Recordings kept {p.retentionDays} days</li>
              </ul>
              <div className="mt-5">{current ? <span className="text-sm text-muted">Your plan</span> : <ActionButton label={`Switch to ${p.name}`} done={`You are on ${p.name} now.`} variant={p.priceMinor > (b?.plan.priceMinor ?? 0) ? "primary" : "secondary"} action={changePlan.bind(null, siteId, p.code)}
                  confirm={{ title: `Switch to ${p.name}?`, body: `${money(p.priceMinor)} a month, up to ${p.cameraLimit} cameras. Recordings are kept for ${p.retentionDays} days.`, button: `Switch to ${p.name}` }} />}</div>
            </div>
          );
        })}
      </div>
      <Panel title="Packs" flush>
        <ul className="divide-y divide-line">
          {packs.map((p) => (
            <li key={p.code} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
              <span className="flex-1">
                <span className="block font-medium text-ink">{p.name}<span className="ml-2 font-normal text-muted">{p.priceMinor ? `${money(p.priceMinor)} a month` : "Included"}</span></span>
                <span className="block text-sm text-muted">{p.templates.map((t) => t.name).join(", ")}</span>
              </span>
              {p.isDefault ? <span><Badge>Always on</Badge></span> : bought(p.code)
                ? <ActionButton size="sm" variant="ghost" label="Remove" done={`${p.name} pack removed.`} action={removePack.bind(null, siteId, bought(p.code)!.itemId)} confirm={{ title: `Remove the ${p.name} pack?`, body: "You can’t make new rules from it any more.", button: "Remove pack" }} />
                : <ActionButton size="sm" label="Add pack" done={`${p.name} pack added.`} action={addPack.bind(null, siteId, p.code)} />}
            </li>
          ))}
        </ul>
      </Panel>
      <div className="mt-8 border-t border-line pt-6">
        {b?.endsAtPeriodEnd ? <p className="text-sm text-muted">Your subscription ends on {dateOnly(b.currentPeriodEnd)}.</p> : (
          <ActionButton variant="ghost" className="-ml-4 text-danger hover:bg-danger-tint hover:text-danger" label="Cancel subscription" done="Your subscription will end after this period." action={cancelSubscription.bind(null, siteId)}
            confirm={{ title: "Cancel the subscription?", body: "It runs until the end of the period you paid for. After that, cameras are no longer watched.", button: "Cancel subscription" }} />
        )}
      </div>
    </RequirePermission>
  );
}
