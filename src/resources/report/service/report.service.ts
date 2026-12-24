import { apiGet } from "@/lib/api-client";
import { listCameras } from "@/resources/camera/service/camera.service";
import { listIncidents } from "@/resources/incident/service/incident.service";
import type { ExportJob, ReportSummary, ZoneMetric } from "@/lib/api/types";

interface ApiSummary { days: number; incidents: { total: number; falseAlarms: number; stillOpen: number; avgSecondsToAcknowledge: number | null } }
interface ApiExport { id: string; reportType: ExportJob["reportType"]; status: ExportJob["status"]; createdAt: string; expiresAt: string | null }
interface ApiPoint { t: string; avg: number | null }

const DAYS = 7;
const HOUR = 3600_000;

/** GET /sites/:siteId/reports/summary?days=7. The split by camera is counted from the incidents themselves. */
export async function getReportSummary(siteId: string): Promise<ReportSummary> {
  const [summary, incidents, cameras] = await Promise.all([apiGet<ApiSummary>(`/sites/${siteId}/reports/summary?days=${DAYS}`), listIncidents(siteId, undefined, 100), listCameras(siteId)]);
  const since = Date.now() - DAYS * 24 * HOUR;
  const recent = incidents.items.filter((i) => Date.parse(i.startedAt) >= since);
  return {
    days: summary.days, incidents: summary.incidents.total, falseAlarms: summary.incidents.falseAlarms, stillOpen: summary.incidents.stillOpen, secondsToRespond: summary.incidents.avgSecondsToAcknowledge,
    byCamera: cameras.map((c) => ({ camera: c.name, incidents: recent.filter((i) => i.cameraId === c.id).length })).sort((a, b) => b.incidents - a.incidents),
  };
}

/** GET /sites/:siteId/zones/:zoneId/metrics and /baseline: people per hour today, next to a normal day */
export async function getZoneMetrics(siteId: string, zoneId: string): Promise<ZoneMetric[]> {
  const dayStart = new Date(`${new Date(Date.now() + 6 * HOUR).toISOString().slice(0, 10)}T00:00:00+06:00`); // midnight in Dhaka
  const base = `/sites/${siteId}/zones/${zoneId}`;
  const [points, normal] = await Promise.all([
    apiGet<ApiPoint[]>(`${base}/metrics?key=count.person&step=hour&from=${dayStart.toISOString()}`),
    apiGet<{ hourOfWeek: number; median: number }[]>(`${base}/baseline?key=count.person`),
  ]);
  if (!points.length) return [];
  const hourOf = (iso: string) => Math.floor((Date.parse(iso) - dayStart.getTime()) / HOUR);
  const weekday = (new Date(dayStart.getTime() + 6 * HOUR).getUTCDay() + 6) % 7; // 0 = Monday, as in the backend
  return Array.from({ length: hourOf(points[points.length - 1].t) + 1 }, (_, hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    avgCount: points.find((p) => hourOf(p.t) === hour)?.avg ?? 0,
    baseline: normal.find((n) => n.hourOfWeek === weekday * 24 + hour)?.median ?? 0,
  }));
}

/** GET /sites/:siteId/exports */
export async function listExports(siteId: string): Promise<ExportJob[]> {
  const rows = await apiGet<ApiExport[]>(`/sites/${siteId}/exports`);
  return rows.map((x) => ({ id: x.id, reportType: x.reportType, status: x.status, requestedAt: x.createdAt, expiresAt: x.expiresAt }));
}
