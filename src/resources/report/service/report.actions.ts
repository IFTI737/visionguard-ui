"use server";

import { attempt, number, save, text, to } from "@/lib/action";
import { apiGet, ApiError } from "@/lib/api-client";
import { isLive } from "@/lib/data-source";

export const createExport = async (siteId: string, form: FormData) => {
  const from = new Date(Date.now() - number(form, "days") * 86_400_000).toISOString();
  return save("POST", to`/sites/${siteId}/exports`, { reportType: text(form, "reportType"), format: "csv", from });
};

/** The download link works for 5 minutes, so it is made when the button is pressed, not when the page loads. */
export async function downloadExport(siteId: string, id: string) {
  if (!isLive) return { ok: true as const };
  return attempt(async () => {
    const job = await apiGet<{ download: { url: string } | null }>(to`/sites/${siteId}/exports/${id}`);
    if (!job.download) throw new ApiError(409, "This file is no longer kept. Make a new export.");
    return { open: job.download.url };
  });
}
