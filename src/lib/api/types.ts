/**
 * Response shapes, named as the NestJS backend returns them (camelCase entity fields).
 * When we connect the real API, only src/lib/api/index.ts changes.
 */
import type { Permission, SiteRole, PlatformRole } from "@/lib/permissions";

export type Severity = "low" | "medium" | "high" | "critical";

export interface Paged<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: PlatformRole;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  status: "active" | "blocked";
  createdAt: string;
}

export interface Site {
  id: string;
  name: string;
  kind: "home" | "farm" | "construction" | "shop" | "workplace" | "other";
  address: string;
  timezone: string;
  mode: "armed" | "paused";
  status: "active" | "suspended" | "deleted";
  sensitivity: number;
  myRole: SiteRole;
  createdAt: string;
}

export interface Area {
  id: string;
  siteId: string;
  name: string;
  sortOrder: number;
  cameraCount: number;
}

export interface Camera {
  id: string;
  siteId: string;
  areaId: string;
  deviceId: string | null;
  name: string;
  sourceKind: "browser" | "rtsp" | "simulator";
  sourceRef: string;
  status: "pending" | "online" | "offline" | "no_signal" | "tampered" | "disabled";
  recordingMode: "off" | "continuous" | "incident_only";
  lastSeenAt: string | null;
  image: string;
}

export type Point = [number, number];

export interface Zone {
  id: string;
  siteId: string;
  cameraId: string;
  name: string;
  kind: "general" | "restricted" | "shed" | "work" | "shelf" | "stock" | "entrance" | "guard_post";
  anchor: "foot" | "center" | "overlap";
  polygon: Point[];
  enabled: boolean;
  mutedUntil: string | null;
}

export interface RuleTemplate {
  id: string;
  code: string;
  name: string;
  description: string;
  packCode: string;
}

export interface Rule {
  id: string;
  siteId: string;
  zoneId: string;
  cameraId: string;
  templateId: string;
  name: string;
  severity: Severity;
  enabled: boolean;
  schedule: { from: string; to: string } | null;
  sustainS: number;
  cooldownS: number;
  mutedUntil: string | null;
}

export interface Incident {
  id: string;
  siteId: string;
  ruleId: string | null;
  zoneId: string | null;
  cameraId: string | null;
  kind: string;
  title: string;
  severity: Severity;
  status: "open" | "acknowledged" | "resolved" | "false_alarm";
  riskScore: number;
  reasons: { text: string; points: number }[];
  startedAt: string;
  lastSeenAt: string;
  acknowledgedBy: string | null;
  resolutionNote: string | null;
  notes: { author: string; text: string; at: string }[];
  snapshot: string;
}

export interface Alert {
  id: string;
  siteId: string;
  title: string;
  body: string;
  severity: Severity;
  source: "system" | "manual" | "test";
  status: "active" | "acknowledged" | "exhausted" | "cancelled";
  riskScore: number;
  currentStep: number;
  acknowledgedBy: string | null;
  acknowledgedVia: "app" | "telegram" | "webpush" | "call" | null;
  createdAt: string;
  deliveries: { channel: "inapp" | "webpush" | "telegram" | "call"; to: string; at: string; result: string }[];
}

export interface Member {
  id: string;
  siteId: string;
  userId: string | null;
  displayName: string;
  email: string | null;
  phone: string;
  role: SiteRole | "contact";
  status: "invited" | "active" | "removed";
  permissions: Permission[];
  allAreas: boolean;
  callPriority: number | null;
  joinedAt: string | null;
}

export interface Device {
  id: string;
  siteId: string;
  name: string;
  kind: "browser" | "simulator" | "gateway" | "cloud_worker";
  status: "pending" | "active" | "disabled";
  lastSeenAt: string | null;
  lastIp: string | null;
  swVersion: string | null;
  cameraCount: number;
}

export interface EscalationStep {
  step: number;
  afterS: number;
  channels: ("inapp" | "webpush" | "telegram" | "call")[];
  target: string;
}

export interface EscalationPolicy {
  id: string;
  siteId: string;
  name: string;
  isDefault: boolean;
  minSeverity: Severity;
  steps: EscalationStep[];
}

export interface Plan {
  code: "basic" | "standard" | "pro";
  name: string;
  priceMinor: number;
  cameraLimit: number;
  memberLimit: number | null;
  packSlots: number;
  retentionDays: number;
}

export interface Pack {
  code: string;
  name: string;
  description: string;
  priceMinor: number;
  isDefault: boolean;
  templates: RuleTemplate[];
}

export interface Billing {
  siteId: string;
  plan: Plan;
  status: "active" | "past_due" | "cancelled";
  currentPeriodEnd: string;
  packs: { itemId: string; pack: Pack }[];
  usage: { cameras: number; members: number };
}

export interface Invoice {
  id: string;
  siteId: string;
  number: string;
  status: "draft" | "open" | "paid" | "void";
  currency: "BDT";
  totalMinor: number;
  periodStart: string;
  periodEnd: string;
  issuedAt: string;
  dueAt: string;
  paidAt: string | null;
  lines: { label: string; amountMinor: number }[];
}

export interface Message {
  id: string;
  author: string;
  authorRole: string;
  body: string;
  at: string;
  mine: boolean;
  system?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  unread: number;
}

export interface Session {
  id: string;
  device: string;
  location: string;
  lastUsedAt: string;
  current: boolean;
}

export interface Endpoint {
  id: string;
  kind: "webpush" | "telegram";
  label: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  subject: string;
  category: "complaint" | "bug" | "billing" | "false_alarm" | "feature_request" | "other";
  priority: "low" | "normal" | "high" | "urgent";
  status: "open" | "in_progress" | "waiting_customer" | "resolved" | "closed";
  requester: string;
  siteName: string | null;
  createdAt: string;
  updatedAt: string;
  messages: { author: string; staff: boolean; body: string; at: string }[];
}

export interface ExportJob {
  id: string;
  kind: "incidents_csv" | "alerts_csv" | "zone_metrics_csv";
  status: "queued" | "running" | "done" | "failed";
  requestedAt: string;
  rows: number | null;
}

export interface Recording {
  id: string;
  cameraId: string;
  kind: "clip" | "snapshot";
  startedAt: string;
  durationS: number | null;
  incidentId: string | null;
  image: string;
}

export interface ZoneMetric {
  hour: string;
  avgCount: number;
  baseline: number;
}

export interface AdminSite {
  id: string;
  name: string;
  owner: string;
  plan: Plan["code"];
  cameras: number;
  status: Site["status"];
  openIncidents: number;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}

export interface Feedback {
  id: string;
  siteName: string;
  ruleName: string;
  verdict: "real" | "false_alarm";
  reason: string | null;
  at: string;
}
