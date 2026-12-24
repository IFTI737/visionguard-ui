import { cache } from "react";
import { apiFind, apiGet } from "@/lib/api-client";
import { memberNames } from "@/resources/site/service/site.service";
import type { Alert, EscalationPolicy, Paged, Severity } from "@/lib/api/types";

type Channel = Alert["deliveries"][number]["channel"];
interface ApiAlert {
  id: string; siteId: string; source: Alert["source"]; title: string; body: string | null; severity: Severity; riskScore: number | null; status: Alert["status"];
  currentStep: number; acknowledgedBy: string | null; acknowledgedVia: Alert["acknowledgedVia"]; createdAt: string;
  recipients?: { name?: string; attempts: { channel: Channel; status: string; error: string | null; createdAt: string }[] }[];
}
interface ApiPolicy {
  id: string; siteId: string; name: string; isDefault: boolean; minSeverity: Severity;
  steps: { stepNo: number; waitS: number; channels: Channel[]; audience: "all_members" | "role" | "call_list"; role: string | null; callCount: number }[];
}

const RESULT: Record<string, string> = {
  queued: "Waiting", sent: "Sent", delivered: "Delivered", failed: "Not delivered", ringing: "Ringing", answered: "Answered", no_answer: "No answer", busy: "Busy", cancelled: "Cancelled",
};

const toAlert = (a: ApiAlert, name: (id: string | null) => string | null): Alert => ({
  id: a.id, siteId: a.siteId, title: a.title, body: a.body ?? "", severity: a.severity, source: a.source, status: a.status, riskScore: a.riskScore ?? 0,
  currentStep: a.currentStep, acknowledgedBy: name(a.acknowledgedBy), acknowledgedVia: a.acknowledgedVia, createdAt: a.createdAt,
  deliveries: (a.recipients ?? []).flatMap((r) =>
    r.attempts.map((t) => ({ channel: t.channel, to: r.name ?? "A team member", at: t.createdAt, result: `${RESULT[t.status] ?? t.status}${t.error ? (/no \w+ endpoint linked/.test(t.error) ? ", not linked yet" : `: ${t.error}`) : ""}` })),
  ),
});

/** GET /sites/:siteId/alerts */
export const listAlerts = cache(async (siteId: string): Promise<Paged<Alert>> => {
  const [page, name] = await Promise.all([apiGet<Paged<ApiAlert>>(`/sites/${siteId}/alerts?limit=100`), memberNames(siteId)]);
  return { ...page, items: page.items.map((a) => toAlert(a, name)) };
});

/** GET /sites/:siteId/alerts/:id, with every message that was sent */
export async function getAlert(siteId: string, id: string): Promise<Alert | null> {
  const [alert, name] = await Promise.all([apiFind<ApiAlert>(`/sites/${siteId}/alerts/${id}`), memberNames(siteId)]);
  return alert && toAlert(alert, name);
}

/** GET /sites/:siteId/escalation-policies */
export async function listPolicies(siteId: string): Promise<EscalationPolicy[]> {
  const rows = await apiGet<ApiPolicy[]>(`/sites/${siteId}/escalation-policies`);
  return rows.map((p) => ({
    id: p.id, siteId: p.siteId, name: p.name, isDefault: p.isDefault, minSeverity: p.minSeverity,
    steps: p.steps.map((s) => ({
      step: s.stepNo, afterS: s.waitS, channels: s.channels,
      target: s.audience === "call_list" ? `First ${s.callCount} on the call list` : s.audience === "role" ? `Everyone with the ${s.role} role` : "Everyone who receives alerts",
    })),
  }));
}
