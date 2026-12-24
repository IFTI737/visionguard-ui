/**
 * The only place pages get data from.
 * NEXT_PUBLIC_DATA_SOURCE in .env.local decides where it comes from: sample data (demo.ts) or the NestJS backend (live.ts).
 */
import { isLive } from "@/lib/data-source";
import * as demo from "./demo";
import * as live from "./live";

export * from "./types";

// `typeof demo` makes TypeScript check that the backend version returns exactly the same shapes.
const source: typeof demo = isLive ? live : demo;

export const {
  getPlans, getPacks, getTemplates, getMe, getMySites, getSessions, getEndpoints, getSite, getAccess,
  listAreas, listCameras, getCamera, listZones, getModelAssignments, listRules, getRule, listIncidents,
  getIncident, getIncidentByToken, listAlerts, getAlert, listPolicies, listRecordings, getClip,
  getReportSummary, getZoneMetrics, listExports, listMembers, listDevices, getConversation, listMessages,
  getBilling, listInvoices, getInvoice, listMyTickets, getTicket, listAllTickets, listAdminSites, getAdminSite,
  listUsers, getRevenue, getSubscriptions, getUsage, getHealth, listFeedback, listAudit, allIds,
} = source;
