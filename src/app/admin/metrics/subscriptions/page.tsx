import type { Metadata } from "next";
import { getMetrics } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { RequireAdmin } from "@/components/ui/Can";

export const metadata: Metadata = { title: "Subscriptions" };

export default async function SubscriptionsPage() {
  const { subscriptions: s } = await getMetrics();
  const total = s.basic + s.standard + s.pro;
  return (
    <RequireAdmin>
      <PageHeader title="Subscriptions" description={`${total} paying sites.`} />
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <Panel title="By plan">
          <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label={`Basic ${s.basic}, Standard ${s.standard}, Pro ${s.pro}`}>
            <span className="bg-line-strong" style={{ width: `${(s.basic / total) * 100}%` }} />
            <span className="bg-brand" style={{ width: `${(s.standard / total) * 100}%` }} />
            <span className="bg-ink" style={{ width: `${(s.pro / total) * 100}%` }} />
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-sm">
            {[["Basic", s.basic, "bg-line-strong"], ["Standard", s.standard, "bg-brand"], ["Pro", s.pro, "bg-ink"]].map(([l, v, c]) => (
              <li key={l as string} className="flex items-center gap-2"><span className={`size-2.5 rounded-sm ${c}`} /><span className="flex-1 text-ink-2">{l}</span><span className="tabular-nums">{v}</span></li>
            ))}
          </ul>
        </Panel>
        <Panel title="Extra packs sold">
          <ul className="flex flex-col gap-2 text-sm">
            {Object.entries(s.packs).map(([k, v]) => (
              <li key={k} className="flex justify-between"><span className="text-ink-2">{k[0].toUpperCase() + k.slice(1)}</span><span className="tabular-nums">{v}</span></li>
            ))}
          </ul>
        </Panel>
      </div>
    </RequireAdmin>
  );
}
