import { cache } from "react";
import { apiFind, apiGet } from "@/lib/api-client";
import type { PlatformRole } from "@/lib/permissions";
import type { AdminSite, AdminSiteDetail, AuditEntry, Feedback, HealthCheck, Paged, User } from "@/lib/api/types";

interface ApiUser { id: string; name: string; email: string; platformRole: PlatformRole; status: User["status"]; createdAt: string }
interface ApiAudit { id: string; createdAt: string; siteId: string | null; actorKind: string; actorId: string | null; action: string; entityType: string | null; entityId: string | null }
interface ApiFeedback { id: string; siteId: string; label: string; reason: string | null; detections: { cls: string }[]; createdAt: string }
interface ApiUsage { users: number; activeSites: number; cameras: number; camerasOnline: number; incidents24h: number; alerts24h: number; openTickets: number }
interface ApiHealth { database: { ok: boolean; ms: number }; redis: { ok: boolean }; queues: Record<string, { waiting: number; failed: number }>; defaultPartitionRows: number }

const loadUsers = cache(async () => (await apiGet<Paged<ApiUser>>("/admin/users?limit=100")).items);

/** GET /admin/sites */
export const listAdminSites = cache(async (): Promise<AdminSite[]> => (await apiGet<Paged<AdminSite>>("/admin/sites?limit=100")).items);

/** GET /admin/users */
export const listUsers = async (): Promise<User[]> =>
  (await loadUsers()).map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.platformRole, emailVerified: true, twoFactorEnabled: false, status: u.status, createdAt: u.createdAt }));

/** Tickets and logs carry ids. Staff may read both lists, so the pages can show names. */
export const staffDirectory = cache(async () => {
  const [users, sites] = await Promise.all([loadUsers(), listAdminSites()]);
  return {
    user: (id: string | null) => users.find((u) => u.id === id)?.name ?? "Unknown user",
    site: (id: string | null) => sites.find((s) => s.id === id)?.name ?? null,
  };
});

/** GET /admin/sites/:id/summary. Every look is written to the audit log. */
export async function getAdminSite(id: string): Promise<AdminSiteDetail | null> {
  const s = await apiFind<Omit<AdminSiteDetail, "id" | "name" | "kind" | "status"> & { site: Pick<AdminSiteDetail, "id" | "name" | "kind" | "status"> }>(`/admin/sites/${id}/summary`);
  if (!s) return null;
  const { site, ...rest } = s;
  return { ...site, ...rest };
}

/** GET /admin/metrics/revenue: money received, oldest month first */
export async function getRevenue() {
  const { perMonth } = await apiGet<{ perMonth: { month: string; paidMinor: number }[] }>("/admin/metrics/revenue");
  return perMonth.map((m) => ({ month: new Date(`${m.month}-01T00:00:00Z`).toLocaleString("en-GB", { month: "short", timeZone: "UTC" }), bdt: Math.round(m.paidMinor / 100) })).reverse();
}

/** GET /admin/metrics/subscriptions */
export async function getSubscriptions() {
  const s = await apiGet<{ byPlan: { plan: string; n: number }[]; addons: { pack: string; n: number }[] }>("/admin/metrics/subscriptions");
  return { byPlan: s.byPlan.map((p) => ({ label: p.plan, n: p.n })), packs: s.addons.map((p) => ({ label: p.pack, n: p.n })) };
}

/** GET /admin/metrics/usage */
export async function getUsage() {
  const u = await apiGet<ApiUsage>("/admin/metrics/usage");
  return [
    { label: "People with an account", value: String(u.users) }, { label: "Active sites", value: String(u.activeSites) }, { label: "Cameras online", value: `${u.camerasOnline} of ${u.cameras}` },
    { label: "Incidents in 24 hours", value: String(u.incidents24h) }, { label: "Alerts in 24 hours", value: String(u.alerts24h) }, { label: "Open tickets", value: String(u.openTickets) },
  ];
}

/** GET /admin/health */
export async function getHealth(): Promise<HealthCheck[]> {
  const h = await apiGet<ApiHealth>("/admin/health");
  return [
    { name: "PostgreSQL", status: h.database.ok ? "ok" : "down", detail: `Answered in ${h.database.ms} ms` },
    { name: "Redis", status: h.redis.ok ? "ok" : "down", detail: h.redis.ok ? "Answered" : "No answer" },
    ...Object.entries(h.queues).map(([name, q]): HealthCheck => ({ name: `${name[0].toUpperCase()}${name.slice(1)} queue`, status: q.failed ? "warn" : "ok", detail: `${q.waiting} waiting, ${q.failed} failed` })),
  ];
}

/** GET /admin/feedback */
export async function listFeedback(): Promise<Feedback[]> {
  const [page, names] = await Promise.all([apiGet<Paged<ApiFeedback>>("/admin/feedback?limit=100"), staffDirectory()]);
  return page.items.map((f) => ({
    id: f.id, siteName: names.site(f.siteId) ?? "Deleted site", label: f.detections.length ? `Saw: ${[...new Set(f.detections.map((d) => d.cls))].join(", ")}` : "Camera check",
    verdict: f.label === "true_positive" ? "real" : "false_alarm", reason: f.reason, at: f.createdAt,
  }));
}

/** GET /admin/audit */
export async function listAudit(): Promise<AuditEntry[]> {
  const [page, names] = await Promise.all([apiGet<Paged<ApiAudit>>("/admin/audit?limit=100"), staffDirectory()]);
  return page.items.map((a) => ({
    id: a.id, at: a.createdAt, action: a.action.replace(/^admin\./, "").replace(/[._]/g, " "),
    actor: a.actorKind === "system" ? "VisionGuard" : a.actorKind === "device" ? "A device" : `${names.user(a.actorId)}${a.actorKind === "staff" ? " (staff)" : ""}`,
    target: names.site(a.siteId) ?? a.entityType?.replace(/_/g, " ") ?? "–",
  }));
}
