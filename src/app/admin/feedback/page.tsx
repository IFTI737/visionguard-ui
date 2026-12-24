import type { Metadata } from "next";
import { listFeedback } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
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
        <DataTable label="Feedback" empty={<EmptyState title="No feedback yet" body="It arrives when customers mark an incident as a false alarm and agreed to share it." />} filters={[{ label: "Real", value: "real" }, { label: "False alarm", value: "false_alarm" }]}
          columns={[{ header: "Detection" }, { header: "Verdict" }, { header: "Reason" }, { header: "When", hideOnMobile: true }]}
          rows={rows.map((f) => ({
            key: f.id, filter: f.verdict,
            cells: [
              <span key="r"><span className="block font-medium">{f.label}</span><span className="block text-2xs text-muted">{f.siteName}</span></span>,
              f.verdict === "real" ? <Badge key="v" tone="success" dot>Real</Badge> : <Badge key="v" tone="warn">False alarm</Badge>,
              f.reason ? humanize(f.reason) : "—",
              <span key="w" className="text-muted">{ago(f.at)}</span>,
            ],
          }))} />
      </Panel>
    </RequireAdmin>
  );
}
