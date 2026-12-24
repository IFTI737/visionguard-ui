import type { Metadata } from "next";
import { getMySites, listMyTickets } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { DialogButton } from "@/components/ui/Actions";
import { createTicket } from "@/resources/support/service/support.actions";

export const metadata: Metadata = { title: "Support" };

const TOPICS = [
  { value: "bug", label: "Something doesn’t work" }, { value: "false_alarm", label: "False alarms" }, { value: "billing", label: "Payment" },
  { value: "feature_request", label: "An idea or a special pack" }, { value: "complaint", label: "Complaint" }, { value: "other", label: "Something else" },
];

export default async function SupportPage() {
  const [tickets, sites] = await Promise.all([listMyTickets(), getMySites()]);
  return (
    <>
      <PageHeader title="Support" description="Ask us anything. We reply within a working day, faster for urgent camera problems."
        actions={<DialogButton label="New ticket" title="Contact support" submit="Send" done="Sent. The answer appears here." action={createTicket}
          fields={[
            { name: "subject", label: "Subject", required: true, minLength: 3, placeholder: "The rooftop camera is blurry at night" },
            { name: "category", label: "What is it about?", type: "select", options: TOPICS },
            { name: "siteId", label: "Which site?", type: "select", options: [...sites.map((s) => ({ value: s.id, label: s.name })), { value: "", label: "Not about one site" }] },
            { name: "body", label: "What happened?", type: "textarea", required: true },
          ]} />} />
      <Panel flush>
        <DataTable label="Your tickets" empty={<EmptyState title="No tickets" body="When you write to us, the conversation is kept here." />}
          columns={[{ header: "Ticket" }, { header: "Topic" }, { header: "Status" }, { header: "Updated", hideOnMobile: true }]}
          rows={tickets.map((t) => ({
            key: t.id, href: `/support/${t.id}`,
            cells: [<span key="s" className="font-medium">{t.subject}</span>, humanize(t.category), <StatusBadge key="st" status={t.status} />, <span key="u" className="text-muted">{ago(t.updatedAt)}</span>],
          }))} />
      </Panel>
    </>
  );
}
