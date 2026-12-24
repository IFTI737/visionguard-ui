import { apiFind, apiGet } from "@/lib/api-client";
import { listZones } from "@/resources/camera/service/camera.service";
import type { Rule, Severity } from "@/lib/api/types";

type Params = Record<string, unknown> & { kind?: string };
interface ApiRule {
  id: string; siteId: string; zoneId: string | null; cameraId: string | null; name: string; params: Params; severity: Severity;
  schedule: { windows: { from: string; to: string }[] } | null; sustainS: number; cooldownS: number; enabled: boolean; mutedUntil: string | null;
  template?: { code: string; name: string };
}

/** The rule's numbers as one short phrase. Each rule kind has its own params (see rule-params.ts in the backend). */
function watches(p: Params): string {
  const list = (v: unknown) => (Array.isArray(v) ? v.map((x) => String(x).replace(/_/g, " ")).join(" or ") : String(v));
  if ("subjects" in p) return Number(p.min) > 1 ? `${p.min} or more: ${list(p.subjects)}` : `Any ${list(p.subjects)}`;
  if ("required" in p) return `Missing ${list(p.required)}`;
  if ("check" in p) return p.check === "offline" ? "Camera stops sending" : "Camera covered or moved";
  if ("a" in p) return `${list(p.a)} close to ${list(p.b)}`;
  if ("measure" in p) return `${list(p.measure)} ${p.op === "lt" ? "below" : "above"} ${p.on}`;
  if ("subject" in p) return p.max !== undefined ? `More than ${p.max}: ${list(p.subject)}` : `Fewer than ${p.min}: ${list(p.subject)}`;
  if ("metric" in p) return `Unusual ${String(p.metric).replace(/^(count|measure)\./, "").replace(/_/g, " ")} count`;
  return "Custom";
}

function toRule(r: ApiRule, cameraOfZone: (zoneId: string) => string | null): Rule {
  const window = r.schedule?.windows[0];
  return {
    id: r.id, siteId: r.siteId, zoneId: r.zoneId, cameraId: r.cameraId ?? (r.zoneId ? cameraOfZone(r.zoneId) : null), templateCode: r.template?.code ?? null, watches: watches(r.params),
    name: r.name, severity: r.severity, enabled: r.enabled, schedule: window ? { from: window.from, to: window.to } : null, sustainS: r.sustainS, cooldownS: r.cooldownS, mutedUntil: r.mutedUntil,
  };
}

/** GET /sites/:siteId/rules */
export async function listRules(siteId: string): Promise<Rule[]> {
  const [rules, zones] = await Promise.all([apiGet<ApiRule[]>(`/sites/${siteId}/rules`), listZones(siteId)]);
  return rules.map((r) => toRule(r, (id) => zones.find((z) => z.id === id)?.cameraId ?? null));
}

/** GET /sites/:siteId/rules/:ruleId */
export async function getRule(siteId: string, ruleId: string): Promise<Rule | null> {
  const [rule, zones] = await Promise.all([apiFind<ApiRule>(`/sites/${siteId}/rules/${ruleId}`), listZones(siteId)]);
  return rule && toRule(rule, (id) => zones.find((z) => z.id === id)?.cameraId ?? null);
}
