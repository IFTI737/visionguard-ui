import type { Metadata } from "next";
import { getUsage } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequireAdmin } from "@/components/ui/Can";

export const metadata: Metadata = { title: "Usage" };

export default async function UsagePage() {
  const rows = await getUsage();
  return (
    <RequireAdmin>
      <PageHeader title="Usage" description="Across the whole platform." />
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-3">
        {rows.map(({ label, value }) => (
          <div key={label} className="bg-paper px-5 py-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 font-wide text-3xl font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </RequireAdmin>
  );
}
