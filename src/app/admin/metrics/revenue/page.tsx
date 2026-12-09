import type { Metadata } from "next";
import { getMetrics } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { RequireAdmin } from "@/components/ui/Can";

export const metadata: Metadata = { title: "Revenue" };

export default async function RevenuePage() {
  const { revenue } = await getMetrics();
  const max = Math.max(...revenue.map((r) => r.bdt));
  return (
    <RequireAdmin>
      <PageHeader title="Revenue" description="Paid invoices per month, in taka. December is month to date." />
      <Panel className="max-w-3xl">
        <ul className="flex h-64 items-end gap-4 sm:gap-8" role="img" aria-label="Revenue by month">
          {revenue.map((r) => (
            <li key={r.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-2xs tabular-nums text-ink-2">{r.bdt ? `Tk ${r.bdt.toLocaleString("en-US")}` : "—"}</span>
              <span className={`w-full rounded-t-sm ${r.month === "Dec" ? "bg-brand/45" : "bg-brand"}`} style={{ height: `${(r.bdt / max) * 85}%` }} />
              <span className="text-sm text-muted">{r.month}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </RequireAdmin>
  );
}
