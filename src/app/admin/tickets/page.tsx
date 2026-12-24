import type { Metadata } from "next";
import { listAllTickets } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { Badge, StatusBadge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Tickets" };
const PRI = { urgent: "danger", high: "warn", normal: "neutral", low: "neutral" } as const;

export default async function AdminTicketsPage() {
  const tickets = await listAllTickets();
  return (
    <>
      <PageHeader title="Tickets" description="Every customer ticket. Urgent and high come first." />
      <Panel flush>
        <DataTable label="Tickets" empty={<EmptyState title="No tickets here" body="Nothing matches, or every customer is happy." />}
          filters={[{ label: "Open", value: "open" }, { label: "In progress", value: "in_progress" }, { label: "Waiting for customer", value: "waiting_customer" }, { label: "Resolved", value: "resolved" }]}
          columns={[{ header: "Ticket" }, { header: "Priority" }, { header: "Status" }, { header: "Customer", hideOnMobile: true }, { header: "Updated", hideOnMobile: true }]}
          rows={[...tickets].sort((a, b) => ["urgent", "high", "normal", "low"].indexOf(a.priority) - ["urgent", "high", "normal", "low"].indexOf(b.priority)).map((t) => ({
            key: t.id, href: `/admin/tickets/${t.id}`, filter: t.status,
            cells: [
              <span key="s"><span className="block font-medium">{t.subject}</span><span className="block text-2xs text-muted">{humanize(t.category)}</span></span>,
              <Badge key="p" tone={PRI[t.priority]}>{humanize(t.priority)}</Badge>,
              <StatusBadge key="st" status={t.status} />,
              <span key="c"><span className="block">{t.requester}</span><span className="block text-2xs text-muted">{t.siteName}</span></span>,
              <span key="u" className="text-muted">{ago(t.updatedAt)}</span>,
            ],
          }))} />
      </Panel>
    </>
  );
}
