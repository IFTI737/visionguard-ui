import { cache } from "react";
import { apiFind, apiGet } from "@/lib/api-client";
import { incidentSnapshot, listSnapshots, toBoxes, type ApiDetection } from "@/resources/media/service/media.service";
import { memberNames } from "@/resources/site/service/site.service";
import type { Incident, IncidentEvent, Paged, Severity } from "@/lib/api/types";

interface ApiRisk { base: number; time: number; magnitude: number; duration: number; anomaly: number }
interface ApiEvent { id: string; type: string; actorMemberId: string | null; data: { text?: string; note?: string; reason?: string }; createdAt: string }
interface ApiIncident {
  id: string; siteId: string; ruleId: string | null; zoneId: string | null; cameraId: string | null; kind: string; title: string; severity: Severity;
  status: Incident["status"]; riskScore: number; startedAt: string; lastSeenAt: string; acknowledgedBy: string | null; resolutionNote: string | null;
  observed: { risk?: ApiRisk; boxes?: ApiDetection[]; avgConf?: number }; events?: ApiEvent[];
}

const SEVERITY_WORD: Record<Severity, string> = { low: "Low", medium: "Medium", high: "High", critical: "Critical" };

/** The parts of the score, as the engine added them up. What is left over is the adjustment for how sure the AI was. */
function reasons(i: ApiIncident) {
  const risk = i.observed.risk;
  if (!risk) return [];
  const parts = [
    { text: `${SEVERITY_WORD[i.severity]} severity rule`, points: risk.base },
    { text: "At night, or in the rule's restricted hours", points: risk.time },
    { text: "How far past the limit", points: Math.round(risk.magnitude) },
    { text: "It kept going", points: Math.round(risk.duration) },
    { text: "Unusual for this hour of the week", points: Math.round(risk.anomaly) },
  ].filter((p) => p.points > 0);
  const rest = i.riskScore - parts.reduce((sum, p) => sum + p.points, 0);
  if (rest) parts.push({ text: `Adjusted: the AI was ${Math.round((i.observed.avgConf ?? 1) * 100)}% sure`, points: rest });
  return parts;
}

const EVENT_TEXT: Record<string, string> = {
  created: "VisionGuard opened this incident", recurred: "It happened again", severity_changed: "The severity changed", alert_sent: "Alert sent to the team",
  acknowledged: "Saw it and is checking", resolved: "Closed the incident", false_alarm: "Marked it as a false alarm", reopened: "Opened it again",
  condition_cleared: "The problem stopped by itself", clip_ready: "The video clip is ready",
};

export const incidentCode = (id: string) => `INC-${id.slice(0, 6).toUpperCase()}`;

function toIncident(i: ApiIncident, name: (id: string | null) => string | null, snapshot: { url: string; detections: ApiDetection[] } | null): Incident {
  return {
    id: i.id, code: incidentCode(i.id), siteId: i.siteId, ruleId: i.ruleId, zoneId: i.zoneId, cameraId: i.cameraId, kind: i.kind, title: i.title, severity: i.severity,
    status: i.status, riskScore: i.riskScore, reasons: reasons(i), startedAt: i.startedAt, lastSeenAt: i.lastSeenAt, acknowledgedBy: name(i.acknowledgedBy), resolutionNote: i.resolutionNote,
    events: (i.events ?? []).map((e): IncidentEvent => ({
      id: e.id, type: e.type, actor: name(e.actorMemberId), at: e.createdAt,
      text: e.data.text ?? e.data.note ?? (e.data.reason ? `False alarm: ${e.data.reason.replace(/_/g, " ")}` : (EVENT_TEXT[e.type] ?? e.type.replace(/_/g, " "))),
    })),
    snapshot: snapshot?.url ?? null, boxes: toBoxes(i.observed.boxes?.length ? i.observed.boxes : snapshot?.detections),
  };
}

/** GET /sites/:siteId/incidents?status=&limit=&offset= */
export const listIncidents = cache(async (siteId: string, status?: string, limit = 25, offset = 0): Promise<Paged<Incident>> => {
  const query = new URLSearchParams({ limit: String(limit), offset: String(offset), ...(status ? { status } : {}) });
  const [page, name, snapshots] = await Promise.all([apiGet<Paged<ApiIncident>>(`/sites/${siteId}/incidents?${query}`), memberNames(siteId), listSnapshots(siteId)]);
  return { ...page, items: page.items.map((i) => toIncident(i, name, snapshots.find((s) => s.incidentId === i.id) ?? null)) };
});

/** GET /sites/:siteId/incidents/:id */
export async function getIncident(siteId: string, id: string): Promise<Incident | null> {
  const incident = await apiFind<ApiIncident>(`/sites/${siteId}/incidents/${id}`);
  if (!incident) return null;
  const [name, snapshot] = await Promise.all([memberNames(siteId), incidentSnapshot(siteId, id)]);
  return toIncident(incident, name, snapshot);
}

/** GET /shared/incidents/:token. No login: the backend sends the title and score, never pictures. */
export async function getIncidentByToken(token: string): Promise<Incident | null> {
  const shared = await apiFind<Pick<ApiIncident, "title" | "severity" | "status" | "startedAt" | "riskScore"> & { endedAt: string | null }>(`/shared/incidents/${encodeURIComponent(token)}`).catch((error) => {
    if (error?.status === 403) return null; // the link ran out
    throw error;
  });
  return shared && {
    ...shared, id: "shared", code: "", siteId: "", ruleId: null, zoneId: null, cameraId: null, kind: "", reasons: [], lastSeenAt: shared.endedAt ?? shared.startedAt,
    acknowledgedBy: null, resolutionNote: null, events: [], snapshot: null, boxes: [],
  };
}
