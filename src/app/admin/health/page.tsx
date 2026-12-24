import type { Metadata } from "next";
import { getHealth } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { RequireAdmin } from "@/components/ui/Can";

export const metadata: Metadata = { title: "System health" };

export default async function HealthPage() {
  const health = await getHealth();
  return (
    <RequireAdmin>
      <PageHeader title="System health" description="Checked a moment ago." />
      <ul className="max-w-3xl divide-y divide-line rounded-panel border border-line bg-paper">
        {health.map((h) => (
          <li key={h.name} className="flex items-center gap-3 px-5 py-3.5">
            <span className="min-w-0 flex-1"><span className="block font-medium text-ink">{h.name}</span><span className="block text-sm text-muted">{h.detail}</span></span>
            {h.status === "ok" ? <Badge tone="success" dot>Working</Badge> : h.status === "warn" ? <Badge tone="warn">Check</Badge> : <Badge tone="danger">Down</Badge>}
          </li>
        ))}
      </ul>
    </RequireAdmin>
  );
}
