import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getTicket } from "@/lib/api";
import { ago, dateTime, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { AdminOnly } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";
import { TicketThread } from "@/components/account/TicketThread";

export const metadata: Metadata = { title: "Ticket" };

export async function generateStaticParams() {
  return allIds.tickets.map((id) => ({ id }));
}

export default async function AdminTicketPage({ params }: PageProps<"/admin/tickets/[id]">) {
  const { id } = await params;
  const t = await getTicket(id);
  if (!t) notFound();
  return (
    <>
      <PageHeader back={{ href: "/admin/tickets", label: "Tickets" }} title={t.subject}
        meta={<><StatusBadge status={t.status} /><Badge>{humanize(t.priority)} priority</Badge></>}
        actions={<>
          <DialogButton variant="secondary" label="Change status" title="Update ticket" submit="Save" done="Ticket updated."
            fields={[
              { name: "status", label: "Status", type: "select", options: ["Open", "In progress", "Waiting for customer", "Resolved", "Closed"], defaultValue: humanize(t.status) },
              { name: "priority", label: "Priority", type: "select", options: ["Low", "Normal", "High", "Urgent"], defaultValue: humanize(t.priority) },
            ]} />
          <AdminOnly>
            <DialogButton label="Send quote" title="Send a price quote" description="For custom packs and setups. The customer accepts it from the ticket."
              submit="Send quote" done="Quote sent to the customer."
              fields={[{ name: "what", label: "For", defaultValue: "Custom pond-edge pack" }, { name: "amount", label: "Price per month (Tk)", type: "number", defaultValue: "800" }]} />
          </AdminOnly>
        </>} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <TicketThread staffView initial={t.messages.map((m) => ({ author: m.author, staff: m.staff, body: m.body, when: ago(m.at) }))} />
        <Panel title="Customer">
          <KeyValue rows={[["Name", t.requester], ["Site", t.siteName ?? "—"], ["Opened", dateTime(t.createdAt)], ["Topic", humanize(t.category)]]} />
        </Panel>
      </div>
    </>
  );
}
