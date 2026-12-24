import { apiFind, apiGet } from "@/lib/api-client";
import { staffDirectory } from "@/resources/admin/service/admin.service";
import { getMe } from "@/resources/user/service/user.service";
import type { Paged, Ticket } from "@/lib/api/types";

interface ApiTicket {
  id: string; siteId: string | null; requesterUserId: string; category: Ticket["category"]; subject: string; priority: Ticket["priority"]; status: Ticket["status"];
  createdAt: string; updatedAt: string; messages?: { senderUserId: string | null; body: string; createdAt: string }[];
}

const toTicket = (t: ApiTicket, requester: string, siteName: string | null): Ticket => ({
  id: t.id, subject: t.subject, category: t.category, priority: t.priority, status: t.status, requester, siteName, createdAt: t.createdAt, updatedAt: t.updatedAt,
  messages: (t.messages ?? []).map((m) => {
    const staff = m.senderUserId !== t.requesterUserId;
    return { author: staff ? "VisionGuard" : requester, staff, body: m.body, at: m.createdAt };
  }),
});

/** GET /support/tickets: the visitor's own */
export async function listMyTickets(): Promise<Ticket[]> {
  const [rows, me] = await Promise.all([apiGet<ApiTicket[]>("/support/tickets"), getMe()]);
  return rows.map((t) => toTicket(t, me.name, null));
}

/** GET /support/tickets/:id, or GET /admin/tickets/:id for staff */
export async function getTicket(id: string, staff = false): Promise<Ticket | null> {
  if (!staff) {
    const [ticket, me] = await Promise.all([apiFind<ApiTicket>(`/support/tickets/${id}`), getMe()]);
    return ticket && toTicket(ticket, me.name, null);
  }
  const [ticket, names] = await Promise.all([apiFind<ApiTicket>(`/admin/tickets/${id}`), staffDirectory()]);
  return ticket && toTicket(ticket, names.user(ticket.requesterUserId), names.site(ticket.siteId));
}

/** GET /admin/tickets (support staff) */
export async function listAllTickets(): Promise<Ticket[]> {
  const [page, names] = await Promise.all([apiGet<Paged<ApiTicket>>("/admin/tickets?limit=100"), staffDirectory()]);
  return page.items.map((t) => toTicket(t, names.user(t.requesterUserId), names.site(t.siteId)));
}
