import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getTicket } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { TicketThread } from "@/components/account/TicketThread";

export const metadata: Metadata = { title: "Ticket" };

export async function generateStaticParams() {
  return allIds.tickets.map((ticketId) => ({ ticketId }));
}

export default async function TicketPage({ params }: PageProps<"/support/[ticketId]">) {
  const { ticketId } = await params;
  const t = await getTicket(ticketId);
  if (!t) notFound();
  return (
    <div className="max-w-3xl">
      <PageHeader back={{ href: "/support", label: "Support" }} title={t.subject}
        meta={<><StatusBadge status={t.status} /><Badge>{humanize(t.category)}</Badge></>} />
      <TicketThread ticketId={ticketId} closed={t.status === "closed"} initial={t.messages.map((m) => ({ author: m.author, staff: m.staff, body: m.body, when: ago(m.at) }))} />
    </div>
  );
}
