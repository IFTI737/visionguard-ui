import { apiFind, apiGet, apiOptional } from "@/lib/api-client";
import { getPacks, toPlan, type ApiPlan } from "@/resources/catalog/service/catalog.service";
import type { Billing, Invoice } from "@/lib/api/types";

interface ApiBilling {
  subscription: { status: Billing["status"]; currentPeriodEnd: string; cancelAtPeriodEnd: boolean };
  plan: ApiPlan;
  items: { id: string; packCode: string; packName: string; unitPriceMinor: number }[];
  usage: { cameras: number; members: number };
}
type ApiInvoice = Omit<Invoice, "lines"> & { lines?: { description: string; amountMinor: number }[] };

/** GET /sites/:siteId/billing. Only people with billing.manage may read it; others get null. */
export async function getBilling(siteId: string): Promise<Billing | null> {
  const [b, packs] = await Promise.all([apiOptional<ApiBilling | null>(`/sites/${siteId}/billing`, null), getPacks()]);
  return b && {
    siteId, plan: toPlan(b.plan), status: b.subscription.status, currentPeriodEnd: b.subscription.currentPeriodEnd, endsAtPeriodEnd: b.subscription.cancelAtPeriodEnd, usage: b.usage,
    packs: b.items.map((item) => {
      const pack = packs.find((p) => p.code === item.packCode);
      return { itemId: item.id, code: item.packCode, name: item.packName, description: pack?.description ?? "Made for this site", priceMinor: item.unitPriceMinor, isDefault: pack?.isDefault ?? false };
    }),
  };
}

const toInvoice = (i: ApiInvoice): Invoice => ({
  id: i.id, siteId: i.siteId, number: i.number, status: i.status, currency: i.currency, totalMinor: i.totalMinor, periodStart: i.periodStart, periodEnd: i.periodEnd,
  issuedAt: i.issuedAt, dueAt: i.dueAt, paidAt: i.paidAt, lines: (i.lines ?? []).map((l) => ({ label: l.description, amountMinor: l.amountMinor })),
});

/** GET /sites/:siteId/billing/invoices */
export const listInvoices = async (siteId: string) => (await apiGet<ApiInvoice[]>(`/sites/${siteId}/billing/invoices`)).map(toInvoice);

/** GET /sites/:siteId/billing/invoices/:invoiceId */
export async function getInvoice(siteId: string, id: string) {
  const invoice = await apiFind<ApiInvoice>(`/sites/${siteId}/billing/invoices/${id}`);
  return invoice && toInvoice(invoice);
}
