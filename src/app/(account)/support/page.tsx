import type { Metadata } from "next";
import { listMyTickets } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Support" };

export default async function SupportPage() {
  const tickets = await listMyTickets();
  return (
    <>
      <PageHeader title="Support" description="Ask us anything. We reply within a working day, faster for urgent camera problems."
        actions={<DialogButton label="New ticket" title="Contact support" submit="Send" done="Ticket sent. We'll reply here and by email."
          fields={[
            { name: "subject", label: "Subject", defaultValue: "Rooftop camera blurry at night" },
            { name: "cat", label: "Topic", type: "select", options: ["Something isn't working", "False alarm", "Billing", "Idea or request", "Complaint", "Other"] },
            { name: "body", label: "What happened?", type: "textarea" },
          ]} />} />
      <Panel flush>
        <DataTable label="Your tickets"
          columns={[{ header: "Ticket" }, { header: "Topic" }, { header: "Status" }, { header: "Updated", hideOnMobile: true }]}
          rows={tickets.map((t) => ({
            key: t.id, href: `/support/${t.id}`,
            cells: [<span key="s" className="font-medium text-ink">{t.subject}</span>, humanize(t.category), <StatusBadge key="st" status={t.status} />, <span key="u" className="text-muted">{ago(t.updatedAt)}</span>],
          }))} />
      </Panel>
    </>
  );
}
