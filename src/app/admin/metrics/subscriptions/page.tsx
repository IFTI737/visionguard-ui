import type { Metadata } from "next";
import { getSubscriptions } from "@/lib/api";
import { RequireAdmin } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Subscriptions" };
const COLOURS = ["bg-brand", "bg-ink", "bg-line-strong", "bg-warn-fill"];

export default async function SubscriptionsPage() {
  const { byPlan, packs } = await getSubscriptions();
  const total = byPlan.reduce((sum, p) => sum + p.n, 0);
  return (
    <RequireAdmin>
      <PageHeader title="Subscriptions" description={`${total} site${total === 1 ? "" : "s"} with a plan.`} />
      <div className="grid max-w-4xl gap-6 md:grid-cols-2 md:items-start">
        <Panel title="By plan">
          <div className="flex h-3 gap-[2px] overflow-hidden rounded-full bg-pale" role="img" aria-label={byPlan.map((p) => `${p.label} ${p.n}`).join(", ")}>
            {byPlan.map((p, i) => <span key={p.label} className={COLOURS[i % COLOURS.length]} style={{ width: `${(p.n / Math.max(total, 1)) * 100}%` }} />)}
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-sm">
            {byPlan.map((p, i) => <li key={p.label} className="flex items-center gap-2"><span className={`size-2.5 rounded-sm ${COLOURS[i % COLOURS.length]}`} /><span className="flex-1 text-ink-2">{p.label}</span><span className="tabular-nums">{p.n}</span></li>)}
          </ul>
        </Panel>
        <Panel title="Extra packs sold">
          {packs.length === 0 && <p className="text-sm text-muted">None yet.</p>}
          <ul className="flex flex-col gap-2 text-sm">{packs.map((p) => <li key={p.label} className="flex justify-between"><span className="text-ink-2">{p.label}</span><span className="tabular-nums">{p.n}</span></li>)}</ul>
        </Panel>
      </div>
    </RequireAdmin>
  );
}
