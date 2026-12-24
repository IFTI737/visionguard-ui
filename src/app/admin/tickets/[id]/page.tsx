import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getTicket } from "@/lib/api";
import { ago, dateTime, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { AdminOnly } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";
import { quoteTicket, updateTicket } from "@/resources/support/service/support.actions";
import { TicketThread } from "@/components/account/TicketThread";

export const metadata: Metadata = { title: "Ticket" };

export async function generateStaticParams() {
  return allIds.tickets.map((id) => ({ id }));
}

export default async function AdminTicketPage({ params }: PageProps<"/admin/tickets/[id]">) {
  const { id } = await params;
  const t = await getTicket(id, true);
  if (!t) notFound();
  return (
    <>
      <PageHeader back={{ href: "/admin/tickets", label: "Tickets" }} title={t.subject}
        meta={<><StatusBadge status={t.status} /><Badge>{humanize(t.priority)} priority</Badge></>}
        actions={<>
          <DialogButton variant="secondary" label="Change status" title="Update the ticket" submit="Save" done="Ticket updated." action={updateTicket.bind(null, id)}
            fields={[
              { name: "status", label: "Status", type: "select", options: ["open", "in_progress", "waiting_customer", "resolved", "closed"].map((v) => ({ value: v, label: humanize(v) })), defaultValue: t.status },
              { name: "priority", label: "Priority", type: "select", options: ["low", "normal", "high", "urgent"].map((v) => ({ value: v, label: humanize(v) })), defaultValue: t.priority },
            ]} />
          <AdminOnly>
            {t.category === "feature_request" && (
              <DialogButton label="Send a price" title="Send a price" description="For a pack made for this customer. The ticket then waits for their answer." submit="Send price" done="Price sent." action={quoteTicket.bind(null, id)}
                fields={[{ name: "taka", label: "Taka a month", type: "number", required: true, placeholder: "800" }]} />
            )}
          </AdminOnly>
        </>} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <TicketThread ticketId={id} staffView initial={t.messages.map((m) => ({ author: m.author, staff: m.staff, body: m.body, when: ago(m.at) }))} />
        <Panel title="Customer">
          <KeyValue rows={[["Name", t.requester], ["Site", t.siteName ?? "—"], ["Opened", dateTime(t.createdAt)], ["Topic", humanize(t.category)]]} />
        </Panel>
      </div>
    </>
  );
}
