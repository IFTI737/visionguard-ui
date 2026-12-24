/**
 * The sample data, behind the same functions as the backend (see live.ts).
 */
import { ROLE_PRESETS } from "@/lib/permissions";
import * as db from "./mock";
import type { Access, AdminSite, AdminSiteDetail, Billing, Clip, Conversation, ModelAssignment, Paged, ReportSummary } from "./types";

function page<T>(rows: T[], limit = 25, offset = 0): Paged<T> {
  return { items: rows.slice(offset, offset + limit), total: rows.length, limit, offset };
}
const bySite = <T extends { siteId: string }>(rows: T[], siteId: string) => rows.filter((r) => r.siteId === siteId);

// Catalog (GET /catalog/plans, /catalog/packs)
export const getPlans = async () => db.plans;
export const getPacks = async () => db.packs;
export const getTemplates = async () => db.templates;

// User (GET /me, /me/sites, /auth/sessions, /me/endpoints)
export const getMe = async () => db.me;
export const getMySites = async () => db.sites;
export const getSessions = async () => db.sessions;
export const getEndpoints = async () => db.endpoints;

// Site (GET /sites/:siteId, /members/me)
export const getSite = async (siteId: string) => db.sites.find((s) => s.id === siteId) ?? null;
export const getAccess = async (_siteId: string): Promise<Access> => ({
  memberId: "m-1", role: "owner", permissions: [...ROLE_PRESETS.owner], areas: null, notify: { off: [], quiet: null },
});

// Areas, cameras, zones (GET /areas, /cameras, /cameras/:id, /cameras/:id/zones)
export const listAreas = async (siteId: string) => bySite(db.areas, siteId);
export const listCameras = async (siteId: string) => bySite(db.cameras, siteId);
export const getCamera = async (siteId: string, cameraId: string) =>
  db.cameras.find((c) => c.siteId === siteId && c.id === cameraId) ?? null;
export const listZones = async (siteId: string, cameraId?: string) =>
  bySite(db.zones, siteId).filter((z) => !cameraId || z.cameraId === cameraId);
export const getModelAssignments = async (_siteId: string, cameraId: string): Promise<ModelAssignment[]> => [
  { id: `ma-${cameraId}-1`, name: "Person and vehicle detector", version: "1.0", intervalMs: 1000, conf: 0.35, enabled: true },
];

// Rules (GET /rules, /rules/:id)
export const listRules = async (siteId: string) => bySite(db.rules, siteId);
export const getRule = async (siteId: string, ruleId: string) =>
  db.rules.find((r) => r.siteId === siteId && r.id === ruleId) ?? null;

// Incidents (GET /incidents?status=&limit=&offset=, /incidents/:id)
export const listIncidents = async (siteId: string, status?: string, limit = 25, offset = 0) =>
  page(bySite(db.incidents, siteId).filter((i) => !status || i.status === status), limit, offset);
export const getIncident = async (siteId: string, id: string) =>
  db.incidents.find((i) => i.siteId === siteId && i.id === id) ?? null;
export const getIncidentByToken = async (token: string) => db.incidents.find((i) => `share-${i.id}` === token) ?? null;

// Alerts (GET /alerts, /alerts/:id, /escalation-policies)
export const listAlerts = async (siteId: string) => page(bySite(db.alerts, siteId));
export const getAlert = async (siteId: string, id: string) => db.alerts.find((a) => a.siteId === siteId && a.id === id) ?? null;
export const listPolicies = async (siteId: string) => bySite(db.policies, siteId);

// Media (GET /device/cameras/:id/recordings, /device/snapshots)
export const listRecordings = async (siteId: string) => {
  const ids = new Set(bySite(db.cameras, siteId).map((c) => c.id));
  return db.recordings.filter((r) => ids.has(r.cameraId));
};
export const getClip = async (_siteId: string, _incidentId: string): Promise<Clip | null> => null;

// Reports (GET /reports/summary, /zones/:id/metrics, /exports)
export async function getReportSummary(siteId: string): Promise<ReportSummary> {
  const incs = bySite(db.incidents, siteId);
  return {
    days: 7,
    incidents: incs.length + 9,
    falseAlarms: incs.filter((i) => i.status === "false_alarm").length + 2,
    stillOpen: incs.filter((i) => i.status === "open" || i.status === "acknowledged").length,
    secondsToRespond: 204,
    byCamera: bySite(db.cameras, siteId).map((c, i) => ({ camera: c.name, incidents: [7, 3, 2, 1, 4, 1][i] ?? 0 })),
  };
}
export const getZoneMetrics = async (_siteId: string, _zoneId: string) => db.zoneMetrics;
export const listExports = async (_siteId: string) => db.exportsList;

// Members, devices, chat
export const listMembers = async (siteId: string) => bySite(db.members, siteId);
export const listDevices = async (siteId: string) => bySite(db.devices, siteId);
export const getConversation = async (siteId: string): Promise<Conversation | null> => db.conversations[siteId] ?? null;
export const listMessages = async (_siteId: string, conversationId: string) => db.messages[conversationId] ?? [];

// Billing (GET /billing, /billing/invoices, /billing/invoices/:id)
export const getBilling = async (siteId: string): Promise<Billing | null> => db.billing[siteId] ?? null;
export const listInvoices = async (siteId: string) => bySite(db.invoices, siteId);
export const getInvoice = async (siteId: string, id: string) =>
  db.invoices.find((i) => i.siteId === siteId && i.id === id) ?? null;

// Support (GET /support/tickets, /support/tickets/:id)
export const listMyTickets = async () => db.tickets.filter((t) => t.requester === db.me.name);
export const getTicket = async (id: string, _staff = false) => db.tickets.find((t) => t.id === id) ?? null;

// Admin and support staff (GET /admin/...)
export const listAllTickets = async () => db.tickets;
export const listAdminSites = async (): Promise<AdminSite[]> => db.adminSites;
export const getAdminSite = async (id: string): Promise<AdminSiteDetail | null> => db.adminSites.find((s) => s.id === id) ?? null;
export const listUsers = async () => db.allUsers;
export const getRevenue = async () => db.metrics.revenue;
export const getSubscriptions = async () => db.metrics.subscriptions;
export const getUsage = async () => db.metrics.usage;
export const getHealth = async () => db.metrics.health;
export const listFeedback = async () => db.feedback;
export const listAudit = async () => db.audit;

// Used by generateStaticParams so every demo page is prerendered.
export const allIds = {
  sites: db.sites.map((s) => s.id),
  cameras: db.cameras.map((c) => ({ siteId: c.siteId, cameraId: c.id })),
  rules: db.rules.map((r) => ({ siteId: r.siteId, ruleId: r.id })),
  incidents: db.incidents.map((i) => ({ siteId: i.siteId, id: i.id })),
  alerts: db.alerts.map((a) => ({ siteId: a.siteId, id: a.id })),
  invoices: db.invoices.map((i) => ({ siteId: i.siteId, invoiceId: i.id })),
  tickets: db.tickets.map((t) => t.id),
  adminSites: db.adminSites.map((s) => s.id),
  shareTokens: db.incidents.map((i) => `share-${i.id}`),
};
