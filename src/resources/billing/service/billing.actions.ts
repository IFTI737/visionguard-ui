"use server";

import { save, to } from "@/lib/action";

export const changePlan = async (siteId: string, planCode: string) => save("POST", to`/sites/${siteId}/billing/plan`, { planCode });
export const addPack = async (siteId: string, packCode: string) => save("POST", to`/sites/${siteId}/billing/items`, { packCode });
export const removePack = async (siteId: string, itemId: string) => save("DELETE", to`/sites/${siteId}/billing/items/${itemId}`);
export const cancelSubscription = async (siteId: string) => save("POST", to`/sites/${siteId}/billing/cancel`);
export const issueInvoice = async (siteId: string) =>
  save<{ created: boolean }>("POST", to`/sites/${siteId}/billing/invoices/issue`, undefined, (r) => (r.created ? {} : { message: "This period already has an invoice." }));

/** Only the sandbox gateway exists so far. Its payment is confirmed by the webhook, from Postman. */
export const payInvoice = async (siteId: string, invoiceId: string) =>
  save<{ providerTxnId: string }>("POST", to`/sites/${siteId}/billing/invoices/${invoiceId}/pay`, { provider: "sandbox" }, (r) => ({
    reveal: { title: "Test payment started", value: r.providerTxnId, note: "No real money moves. The invoice turns to Paid when the payment webhook confirms this number (run it from the Postman collection)." },
  }));
