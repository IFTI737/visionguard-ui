import type { NextRequest } from "next/server";
import { to } from "@/lib/action";
import { apiGet, ApiError } from "@/lib/api-client";

/**
 * Gives the export a readable file name. The backend's own link is a long signed key,
 * and the browser would save the file under that key.
 */
export async function GET(_request: NextRequest, { params }: RouteContext<"/api/exports/[siteId]/[id]">) {
  const { siteId, id } = await params;
  try {
    const job = await apiGet<{ reportType: string; format: string; createdAt: string; download: { url: string } | null }>(to`/sites/${siteId}/exports/${id}`);
    const file = job.download && (await fetch(job.download.url, { cache: "no-store" }).catch(() => null));
    if (!file?.ok) return new Response("This file is no longer kept. Make a new export.", { status: 404 });
    return new Response(file.body, {
      headers: {
        "Content-Type": file.headers.get("content-type") ?? "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="visionguard-${job.reportType.replace(/[^a-z]/g, "-")}-${job.createdAt.slice(0, 10)}.${job.format.replace(/[^a-z]/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof ApiError) return new Response(error.message, { status: error.status });
    throw error;
  }
}
