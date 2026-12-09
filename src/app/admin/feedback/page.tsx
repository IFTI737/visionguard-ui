import type { Metadata } from "next";
import { listFeedback } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { RequireAdmin } from "@/components/ui/Can";

export const metadata: Metadata = { title: "Detection feedback" };

export default async function FeedbackPage() {
  const rows = await listFeedback();
  return (
    <RequireAdmin>
      <PageHeader title="Detection feedback" description="When customers mark incidents real or false. Use it to tune rules and models." />
      <Panel flush>
        <DataTable label="Feedback" filters={[{ label: "Real", value: "real" }, { label: "False alarm", value: "false_alarm" }]}
          columns={[{ header: "Rule" }, { header: "Verdict" }, { header: "Reason" }, { header: "When", hideOnMobile: true }]}
          rows={rows.map((f) => ({
            key: f.id, filter: f.verdict,
            cells: [
              <span key="r"><span className="block font-medium text-ink">{f.ruleName}</span><span className="block text-2xs text-muted">{f.siteName}</span></span>,
              f.verdict === "real" ? <Badge key="v" tone="success" dot>Real</Badge> : <Badge key="v" tone="warn" dot>False alarm</Badge>,
              f.reason ? humanize(f.reason) : "—",
              <span key="w" className="text-muted">{ago(f.at)}</span>,
            ],
          }))} />
      </Panel>
    </RequireAdmin>
  );
}
