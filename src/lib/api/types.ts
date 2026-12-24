/**
 * What the pages work with. The demo data and the NestJS backend both arrive in these shapes:
 * src/lib/api/demo.ts and src/resources/<module>/service do the translation.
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
  role: PlatformRole;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  status: "active" | "disabled";
  createdAt: string;
}

export interface Site {
  id: string;
  name: string;
  kind: "home" | "farm" | "construction" | "shop" | "workplace" | "other";
  address: string;
  timezone: string;
  mode: "armed" | "paused";
  pausedUntil: string | null;
  status: "active" | "suspended" | "deleted";
  sensitivity: number;
  shareTrainingData: boolean;
  myRole: SiteRole;
  createdAt: string;
}

/** What the logged-in person may do on one site. */
export interface Access {
  memberId: string;
  role: SiteRole;
  permissions: Permission[];
  /** Names of the areas a guard is limited to. null = the whole site. */
  areas: string[] | null;
  /** Channels the person switched off, and their quiet hours. */
  notify: { off: string[]; quiet: { from: string; to: string } | null };
}

/** One object the AI found. All numbers are 0 to 1 of the picture. */
export interface Box {
  x: number; y: number; w: number; h: number; label: string;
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
  sourceRef: string | null;
  status: "pending" | "online" | "offline" | "no_signal" | "tampered" | "disabled";
  recordingMode: "off" | "continuous" | "incident_only";
  lastSeenAt: string | null;
  /** The newest picture and what the AI saw in it. null = no picture yet. */
  image: string | null;
  imageAt: string | null;
  boxes: Box[];
}

export interface ModelAssignment {
  id: string;
  name: string;
  version: string;
  intervalMs: number;
  conf: number;
  enabled: boolean;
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
  code: string;
  name: string;
  description: string;
  packCode: string;
}

export interface Rule {
  id: string;
  siteId: string;
  /** null for camera checks such as "camera offline", which watch the whole camera. */
  zoneId: string | null;
  cameraId: string | null;
  templateCode: string | null;
  /** What the rule looks for, in words. */
  watches: string;
  name: string;
  severity: Severity;
  enabled: boolean;
  schedule: { from: string; to: string } | null;
  sustainS: number;
  cooldownS: number;
  mutedUntil: string | null;
}

export interface IncidentEvent {
  id: string;
  type: string;
  text: string;
  /** A person, or null when VisionGuard did it. */
  actor: string | null;
  at: string;
}

export interface Incident {
  id: string;
  /** Short number people can say on the phone, e.g. INC-1042. */
  code: string;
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
  events: IncidentEvent[];
  snapshot: string | null;
  boxes: Box[];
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
  phone: string | null;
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
  status: "trialing" | "active" | "past_due" | "cancelled";
  currentPeriodEnd: string;
  packs: { itemId: string; code: string; name: string; description: string; priceMinor: number; isDefault: boolean }[];
  endsAtPeriodEnd: boolean;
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
  issuedAt: string | null;
  dueAt: string | null;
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
  reportType: "incidents" | "alerts";
  status: "queued" | "running" | "ready" | "failed";
  requestedAt: string;
  expiresAt: string | null;
}

export interface Recording {
  id: string;
  cameraId: string;
  kind: "clip" | "snapshot";
  startedAt: string;
  durationS: number | null;
  incidentId: string | null;
  image: string | null;
  /** Set for clips that can be played. */
  video: string | null;
}

/** The pieces of video around one incident, in order. */
export interface Clip {
  complete: boolean;
  segments: { url: string; playFromMs: number; playToMs: number }[];
}

export interface ReportSummary {
  days: number;
  incidents: number;
  falseAlarms: number;
  stillOpen: number;
  secondsToRespond: number | null;
  byCamera: { camera: string; incidents: number }[];
}

export interface ZoneMetric {
  hour: string;
  avgCount: number;
  baseline: number;
}

export interface AdminSite {
  id: string;
  name: string;
  kind: Site["kind"];
  status: Site["status"];
  createdAt: string;
}

/** What staff may see of a customer's site: numbers and titles, never pictures. */
export interface AdminSiteDetail {
  id: string;
  name: string;
  kind: Site["kind"];
  status: Site["status"];
  plan: string | null;
  subscriptionStatus: string | null;
  cameras: number;
  members: number;
  openIncidents: number;
  recentIncidents: { title: string; severity: Severity; status: string; startedAt: string }[];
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
  label: string;
  verdict: "real" | "false_alarm";
  reason: string | null;
  at: string;
}

export interface HealthCheck {
  name: string;
  status: "ok" | "warn" | "down";
  detail: string;
}
