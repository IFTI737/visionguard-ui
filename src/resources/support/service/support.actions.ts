"use server";

import { number, optional, save, text, to } from "@/lib/action";

export const createTicket = async (form: FormData) =>
  save<{ ticket?: { id: string }; id?: string }>("POST", "/support/tickets", { subject: text(form, "subject"), category: text(form, "category"), body: text(form, "body"), siteId: optional(form, "siteId") });

export const replyToTicket = async (id: string, body: string) => save("POST", to`/support/tickets/${id}/messages`, { body });

// Staff only; the backend checks the role
export const replyAsStaff = async (id: string, body: string) => save("POST", to`/admin/tickets/${id}/messages`, { body });
export const updateTicket = async (id: string, form: FormData) => save("PATCH", to`/admin/tickets/${id}`, { status: text(form, "status"), priority: text(form, "priority") });
export const quoteTicket = async (id: string, form: FormData) => save("POST", to`/admin/tickets/${id}/quote`, { priceMinor: Math.round(number(form, "taka") * 100) });
