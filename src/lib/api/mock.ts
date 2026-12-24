/**
 * Dummy data for the v2 UI. Values follow the backend seed (plans, packs, permission presets).
 * Times are fixed so server rendering stays deterministic.
 */
import { DEMO_NOW as NOW } from "@/lib/data-source";
import { ROLE_PRESETS } from "@/lib/permissions";
import { WALKWAY_BOXES } from "@/lib/walkway";
import type {
  AdminSite, AdminSiteDetail, Alert, Area, AuditEntry, Billing, Camera, Conversation, Device, EscalationPolicy,
  Endpoint, ExportJob, Feedback, HealthCheck, Incident, IncidentEvent, Invoice, Member, Message, Pack, Plan, Recording, Rule,
  RuleTemplate, Session, Site, Ticket, User, Zone, ZoneMetric,
} from "./types";

const ago = (minutes: number) => new Date(Date.parse(NOW) - minutes * 60_000).toISOString();

const EMPTY = "/demo/walkway-empty.jpg";
const PERSON = "/demo/walkway-person.jpg";
const boxesFor = (image: string | null | undefined) => (image === PERSON ? WALKWAY_BOXES : []);

export const me: User = {
  id: "u-rahim",
  name: "Rahim Uddin",
  email: "rahim.owner@demo.com",
  role: "customer",
  emailVerified: true,
  twoFactorEnabled: false,
  status: "active",
  createdAt: "2026-09-02T04:10:00.000Z",
};

export const plans: Plan[] = [
  { code: "basic", name: "Basic", priceMinor: 49_900, cameraLimit: 2, memberLimit: 3, packSlots: 0, retentionDays: 3 },
  { code: "standard", name: "Standard", priceMinor: 149_900, cameraLimit: 8, memberLimit: 10, packSlots: 1, retentionDays: 7 },
  { code: "pro", name: "Pro", priceMinor: 399_900, cameraLimit: 32, memberLimit: null, packSlots: 3, retentionDays: 30 },
];

const t = (_id: string, code: string, name: string, description: string, packCode: string): RuleTemplate => ({
  code, name, description, packCode,
});

export const templates: RuleTemplate[] = [
  t("tpl-1", "person_in_zone", "Person in a restricted zone", "Someone stands inside a zone during its active hours.", "core"),
  t("tpl-2", "crowd_over_limit", "Too many people", "More people than allowed are inside a zone.", "core"),
  t("tpl-3", "camera_blocked", "Camera blocked or dark", "The picture goes dark or loses detail.", "core"),
  t("tpl-4", "loitering", "Someone stays too long", "A person stays in one place longer than set.", "core"),
  t("tpl-5", "animal_in_shed", "Animal outside the shed", "Livestock is seen outside its shed at night.", "farm"),
  t("tpl-6", "gate_left_open", "Gate left open", "The farm gate area has no person but stays open.", "farm"),
  t("tpl-7", "shelf_empty", "Shelf running empty", "A watched shelf looks emptier than usual.", "shop"),
  t("tpl-8", "after_hours_entry", "Entry after closing", "Someone enters the shop after closing time.", "shop"),
  t("tpl-9", "no_helmet", "No helmet on site", "A worker in the work zone is not wearing a helmet.", "construction"),
  t("tpl-10", "guard_post_empty", "Guard post empty", "Nobody is at the guard post during a shift.", "workplace"),
];

const pack = (code: string, name: string, description: string, priceMinor: number, isDefault = false): Pack => ({
  code, name, description, priceMinor, isDefault, templates: templates.filter((x) => x.packCode === code),
});

export const packs: Pack[] = [
  pack("core", "Core", "Person detection, crowd limits and camera health. Included with every plan.", 0, true),
  pack("farm", "Farm", "Livestock and gate rules for farms.", 30_000),
  pack("shop", "Shop", "Shelf and after-hours rules for shops.", 30_000),
  pack("workplace", "Workplace", "Guard post and staff-area rules.", 30_000),
  pack("construction", "Construction", "Helmet and work-zone rules for building sites.", 50_000),
];

export const sites: Site[] = [
  {
    id: "uttara-home", name: "Rahim's House, Uttara", kind: "home", address: "House 12, Road 7, Sector 4, Uttara, Dhaka",
    timezone: "Asia/Dhaka", mode: "armed", pausedUntil: null, status: "active", sensitivity: 2, shareTrainingData: true, myRole: "owner", createdAt: "2026-09-02T04:20:00.000Z",
  },
  {
    id: "gazipur-farm", name: "Green Valley Farm, Gazipur", kind: "farm", address: "Bhawal Road, Gazipur",
    timezone: "Asia/Dhaka", mode: "armed", pausedUntil: null, status: "active", sensitivity: 2, shareTrainingData: true, myRole: "owner", createdAt: "2026-10-11T06:00:00.000Z",
  },
];

export const areas: Area[] = [
  { id: "ar-gate", siteId: "uttara-home", name: "Front gate", sortOrder: 1, cameraCount: 1 },
  { id: "ar-roof", siteId: "uttara-home", name: "Rooftop", sortOrder: 2, cameraCount: 1 },
  { id: "ar-garage", siteId: "uttara-home", name: "Garage", sortOrder: 3, cameraCount: 1 },
  { id: "ar-walk", siteId: "uttara-home", name: "Side walkway", sortOrder: 4, cameraCount: 1 },
  { id: "ar-shed", siteId: "gazipur-farm", name: "Cattle shed", sortOrder: 1, cameraCount: 1 },
  { id: "ar-fgate", siteId: "gazipur-farm", name: "Farm gate", sortOrder: 2, cameraCount: 1 },
];

const cam = (
  id: string, siteId: string, areaId: string, name: string, status: Camera["status"], sourceRef: string,
  image = EMPTY, recordingMode: Camera["recordingMode"] = "incident_only", lastSeen = 1,
): Camera => ({
  id, siteId, areaId, deviceId: siteId === "uttara-home" ? "dv-1" : "dv-3", name, sourceKind: "rtsp", sourceRef, status,
  recordingMode, lastSeenAt: status === "offline" ? ago(190) : ago(lastSeen), image, imageAt: ago(status === "offline" ? 190 : 0), boxes: boxesFor(image),
});

export const cameras: Camera[] = [
  cam("cam-gate", "uttara-home", "ar-gate", "Front gate", "online", "192.168.0.61:554"),
  cam("cam-walk", "uttara-home", "ar-walk", "Side walkway", "online", "192.168.0.64:554", PERSON, "continuous"),
  cam("cam-roof", "uttara-home", "ar-roof", "Rooftop stairs", "online", "192.168.0.62:554"),
  cam("cam-garage", "uttara-home", "ar-garage", "Garage", "tampered", "192.168.0.63:554", "/demo/covered.svg"),
  cam("cam-shed", "gazipur-farm", "ar-shed", "Cattle shed", "online", "10.0.0.21:554"),
  cam("cam-fgate", "gazipur-farm", "ar-fgate", "Farm gate", "offline", "10.0.0.22:554"),
];

export const zones: Zone[] = [
  { id: "z-walk", siteId: "uttara-home", cameraId: "cam-walk", name: "Walkway after dark", kind: "restricted", anchor: "foot",
    polygon: [[0.55, 0.32], [0.82, 0.3], [0.9, 0.98], [0.6, 0.98]], enabled: true, mutedUntil: null },
  { id: "z-gate", siteId: "uttara-home", cameraId: "cam-gate", name: "Gate inside line", kind: "entrance", anchor: "foot",
    polygon: [[0.2, 0.55], [0.8, 0.55], [0.9, 0.95], [0.1, 0.95]], enabled: true, mutedUntil: null },
  { id: "z-roof", siteId: "uttara-home", cameraId: "cam-roof", name: "Roof edge", kind: "restricted", anchor: "foot",
    polygon: [[0.05, 0.4], [0.35, 0.38], [0.4, 0.95], [0.02, 0.95]], enabled: true, mutedUntil: null },
  { id: "z-shed", siteId: "gazipur-farm", cameraId: "cam-shed", name: "Shed door", kind: "shed", anchor: "center",
    polygon: [[0.3, 0.3], [0.7, 0.3], [0.7, 0.9], [0.3, 0.9]], enabled: true, mutedUntil: null },
];

export const rules: Rule[] = [
  { id: "r-1", siteId: "uttara-home", zoneId: "z-walk", cameraId: "cam-walk", templateCode: "person_in_zone", watches: "A person in the zone", name: "Person on walkway at night",
    severity: "high", enabled: true, schedule: { from: "18:00", to: "06:00" }, sustainS: 3, cooldownS: 300, mutedUntil: null },
  { id: "r-2", siteId: "uttara-home", zoneId: "z-gate", cameraId: "cam-gate", templateCode: "loitering", watches: "Someone who stays too long", name: "Someone waits at the gate",
    severity: "medium", enabled: true, schedule: null, sustainS: 60, cooldownS: 600, mutedUntil: null },
  { id: "r-3", siteId: "uttara-home", zoneId: "z-roof", cameraId: "cam-roof", templateCode: "person_in_zone", watches: "A person in the zone", name: "Person near roof edge",
    severity: "critical", enabled: true, schedule: null, sustainS: 2, cooldownS: 120, mutedUntil: null },
  { id: "r-4", siteId: "uttara-home", zoneId: "z-gate", cameraId: "cam-gate", templateCode: "camera_blocked", watches: "Picture dark or covered", name: "Gate camera blocked",
    severity: "medium", enabled: false, schedule: null, sustainS: 10, cooldownS: 900, mutedUntil: null },
  { id: "r-5", siteId: "gazipur-farm", zoneId: "z-shed", cameraId: "cam-shed", templateCode: "animal_in_shed", watches: "Cattle outside the shed", name: "Cattle outside at night",
    severity: "high", enabled: true, schedule: { from: "20:00", to: "05:00" }, sustainS: 20, cooldownS: 900, mutedUntil: null },
];

const inc = (
  id: string, siteId: string, title: string, severity: Incident["severity"], status: Incident["status"], riskScore: number,
  minutesAgo: number, opts: Partial<Incident> = {},
): Incident => ({
  id, code: id.toUpperCase(), siteId, ruleId: "r-1", zoneId: "z-walk", cameraId: "cam-walk", kind: "person_in_zone", title, severity, status, riskScore,
  reasons: [
    { text: "Person detected inside the zone", points: 30 },
    { text: "Inside restricted zone “Walkway after dark”", points: 40 },
  ],
  startedAt: ago(minutesAgo), lastSeenAt: ago(Math.max(minutesAgo - 2, 0)), acknowledgedBy: null, resolutionNote: null,
  snapshot: PERSON, ...opts,
  boxes: boxesFor(opts.snapshot === undefined ? PERSON : opts.snapshot),
  events: [
    { id: `${id}-1`, type: "created", text: "VisionGuard opened this incident", actor: null, at: ago(minutesAgo) },
    ...(riskScore >= 50 ? [{ id: `${id}-2`, type: "alert_sent", text: "Alert sent to the team", actor: null, at: ago(minutesAgo) }] : []),
    ...(opts.events ?? []),
  ],
});
const did = (id: string, type: string, text: string, actor: string, minutesAgo: number): IncidentEvent => ({ id, type, text, actor, at: ago(minutesAgo) });

export const incidents: Incident[] = [
  inc("inc-1042", "uttara-home", "Person on the side walkway", "high", "open", 70, 6, {
    reasons: [
      { text: "Person detected inside the zone", points: 30 },
      { text: "Inside restricted zone “Walkway after dark”", points: 40 },
    ],
  }),
  inc("inc-1041", "uttara-home", "Garage camera covered", "medium", "open", 45, 34, {
    ruleId: "r-4", zoneId: null, cameraId: "cam-garage", kind: "camera_blocked", snapshot: "/demo/covered.svg",
    reasons: [
      { text: "Picture is very dark (brightness 11 of 255)", points: 25 },
      { text: "Picture has almost no detail (contrast 3)", points: 20 },
    ],
  }),
  inc("inc-1040", "uttara-home", "Someone waited at the gate for 4 minutes", "medium", "acknowledged", 52, 95, {
    ruleId: "r-2", zoneId: "z-gate", cameraId: "cam-gate", kind: "loitering", acknowledgedBy: "Karim (Guard)",
    snapshot: EMPTY, reasons: [{ text: "Same person stayed 4 min 10 s", points: 52 }],
    events: [
      did("e-1", "acknowledged", "Saw it and is checking", "Karim Mia", 93),
      did("e-2", "note", "Delivery rider waiting for a call. Checked, no problem.", "Karim Mia", 88),
    ],
  }),
  inc("inc-1039", "uttara-home", "Person near the roof edge", "critical", "resolved", 92, 60 * 20, {
    ruleId: "r-3", zoneId: "z-roof", cameraId: "cam-roof", acknowledgedBy: "Rahim Uddin", snapshot: EMPTY,
    resolutionNote: "Water tank cleaner, expected visit.",
    events: [did("e-3", "acknowledged", "Answered the phone call and pressed 1", "Rahim Uddin", 60 * 20 - 2), did("e-4", "resolved", "Water tank cleaner, expected visit.", "Rahim Uddin", 60 * 20 - 15)],
    reasons: [
      { text: "Person detected inside the zone", points: 30 },
      { text: "Hazard zone, always on", points: 62 },
    ],
  }),
  inc("inc-1038", "uttara-home", "Person on the side walkway", "high", "false_alarm", 70, 60 * 27, {
    snapshot: PERSON, resolutionNote: "Authorized person: our driver.",
    events: [did("e-5", "false_alarm", "Authorized person: our driver.", "Rahim Uddin", 60 * 27 - 6)],
  }),
  inc("inc-1037", "uttara-home", "Someone waited at the gate for 2 minutes", "medium", "resolved", 41, 60 * 49, {
    ruleId: "r-2", zoneId: "z-gate", cameraId: "cam-gate", kind: "loitering", snapshot: EMPTY,
    reasons: [{ text: "Same person stayed 2 min 5 s", points: 41 }],
  }),
  inc("inc-2011", "gazipur-farm", "Cow outside the shed after 8 pm", "high", "open", 66, 15, {
    ruleId: "r-5", zoneId: "z-shed", cameraId: "cam-shed", kind: "animal_in_shed", snapshot: EMPTY,
    reasons: [{ text: "Animal outside shed during night hours", points: 66 }],
  }),
];

export const alerts: Alert[] = [
  {
    id: "al-551", siteId: "uttara-home", title: "Person on the side walkway", body: "1 person in “Walkway after dark”. Risk 70.",
    severity: "high", source: "system", status: "active", riskScore: 70, currentStep: 1, acknowledgedBy: null, acknowledgedVia: null,
    createdAt: ago(6),
    deliveries: [
      { channel: "inapp", to: "Rahim, Karim", at: ago(6), result: "Delivered" },
      { channel: "telegram", to: "Rahim", at: ago(6), result: "Delivered" },
      { channel: "webpush", to: "Karim", at: ago(6), result: "Delivered" },
    ],
  },
  {
    id: "al-550", siteId: "uttara-home", title: "Garage camera covered", body: "Picture is dark and has no detail.",
    severity: "medium", source: "system", status: "active", riskScore: 45, currentStep: 1, acknowledgedBy: null, acknowledgedVia: null,
    createdAt: ago(34), deliveries: [{ channel: "inapp", to: "Rahim", at: ago(34), result: "Delivered" }],
  },
  {
    id: "al-549", siteId: "uttara-home", title: "Someone waited at the gate", body: "Same person stayed 4 min 10 s.",
    severity: "medium", source: "system", status: "acknowledged", riskScore: 52, currentStep: 1, acknowledgedBy: "Karim (Guard)",
    acknowledgedVia: "app", createdAt: ago(95), deliveries: [{ channel: "inapp", to: "Rahim, Karim", at: ago(95), result: "Seen by Karim" }],
  },
  {
    id: "al-548", siteId: "uttara-home", title: "Person near the roof edge", body: "Hazard zone, always on. Risk 92.",
    severity: "critical", source: "system", status: "acknowledged", riskScore: 92, currentStep: 2, acknowledgedBy: "Rahim Uddin",
    acknowledgedVia: "call", createdAt: ago(60 * 20),
    deliveries: [
      { channel: "inapp", to: "Rahim, Karim", at: ago(60 * 20), result: "Not seen" },
      { channel: "telegram", to: "Rahim", at: ago(60 * 20), result: "Not seen" },
      { channel: "call", to: "Rahim (+880 1711-000111)", at: ago(60 * 20 - 2), result: "Answered, pressed 1" },
    ],
  },
  {
    id: "al-547", siteId: "uttara-home", title: "Guard check: gate locked?", body: "Karim, please confirm the main gate is locked.",
    severity: "low", source: "manual", status: "cancelled", riskScore: 0, currentStep: 1, acknowledgedBy: null, acknowledgedVia: null,
    createdAt: ago(60 * 26), deliveries: [{ channel: "inapp", to: "Karim", at: ago(60 * 26), result: "Cancelled by Rahim" }],
  },
  {
    id: "al-901", siteId: "gazipur-farm", title: "Cow outside the shed", body: "Animal outside shed during night hours.",
    severity: "high", source: "system", status: "active", riskScore: 66, currentStep: 1, acknowledgedBy: null, acknowledgedVia: null,
    createdAt: ago(15), deliveries: [{ channel: "telegram", to: "Rahim", at: ago(15), result: "Delivered" }],
  },
];

const member = (
  id: string, siteId: string, displayName: string, role: Member["role"], status: Member["status"], email: string | null,
  phone: string, callPriority: number | null, joinedMinutesAgo: number | null,
): Member => ({
  id, siteId, userId: email ? `u-${id}` : null, displayName, email, phone, role, status,
  permissions: role === "contact" ? [] : [...ROLE_PRESETS[role]], allAreas: role !== "guard", callPriority,
  joinedAt: joinedMinutesAgo === null ? null : ago(joinedMinutesAgo),
});

export const members: Member[] = [
  member("m-1", "uttara-home", "Rahim Uddin", "owner", "active", "rahim.owner@demo.com", "+880 1711-000111", 1, 60 * 24 * 98),
  member("m-2", "uttara-home", "Nasrin Akter", "manager", "active", "nasrin@demo.com", "+880 1811-222333", 2, 60 * 24 * 90),
  member("m-3", "uttara-home", "Karim Mia", "guard", "active", "karim.guard@demo.com", "+880 1911-444555", 3, 60 * 24 * 60),
  member("m-4", "uttara-home", "Sumaiya Rahman", "viewer", "active", "sumaiya@demo.com", "+880 1611-666777", null, 60 * 24 * 20),
  member("m-5", "uttara-home", "Jamal (neighbour)", "contact", "active", null, "+880 1511-888999", 4, null),
  member("m-6", "uttara-home", "Tanvir Hasan", "guard", "invited", "tanvir@demo.com", "+880 1311-121212", null, null),
  member("m-7", "gazipur-farm", "Rahim Uddin", "owner", "active", "rahim.owner@demo.com", "+880 1711-000111", 1, 60 * 24 * 59),
  member("m-8", "gazipur-farm", "Abdul Kader", "guard", "active", "kader@demo.com", "+880 1712-343434", 2, 60 * 24 * 50),
];

export const devices: Device[] = [
  { id: "dv-1", siteId: "uttara-home", name: "Home gateway (Raspberry Pi 5)", kind: "gateway", status: "active", lastSeenAt: ago(1),
    lastIp: "192.168.0.50", swVersion: "1.4.2", cameraCount: 4 },
  { id: "dv-2", siteId: "uttara-home", name: "Old phone on the stairs", kind: "browser", status: "pending", lastSeenAt: null,
    lastIp: null, swVersion: null, cameraCount: 0 },
  { id: "dv-3", siteId: "gazipur-farm", name: "Farm gateway", kind: "gateway", status: "active", lastSeenAt: ago(3),
    lastIp: "10.0.0.5", swVersion: "1.4.2", cameraCount: 2 },
];

export const policies: EscalationPolicy[] = [
  {
    id: "ep-1", siteId: "uttara-home", name: "Default", isDefault: true, minSeverity: "medium",
    steps: [
      { step: 1, afterS: 0, channels: ["inapp", "webpush", "telegram"], target: "Everyone who receives alerts" },
      { step: 2, afterS: 120, channels: ["call"], target: "Call list, in order" },
    ],
  },
  {
    id: "ep-2", siteId: "uttara-home", name: "Roof edge (urgent)", isDefault: false, minSeverity: "critical",
    steps: [{ step: 1, afterS: 0, channels: ["inapp", "telegram", "call"], target: "Owner and manager" }],
  },
  {
    id: "ep-3", siteId: "gazipur-farm", name: "Default", isDefault: true, minSeverity: "medium",
    steps: [
      { step: 1, afterS: 0, channels: ["inapp", "telegram"], target: "Everyone who receives alerts" },
      { step: 2, afterS: 180, channels: ["call"], target: "Call list, in order" },
    ],
  },
];

const bought = (itemId: string, p: Pack) => ({ itemId, code: p.code, name: p.name, description: p.description, priceMinor: p.priceMinor, isDefault: p.isDefault });

export const billing: Record<string, Billing> = {
  "uttara-home": {
    siteId: "uttara-home", plan: plans[1], status: "active", currentPeriodEnd: "2027-01-02T00:00:00.000Z",
    packs: [bought("si-1", packs[0])], endsAtPeriodEnd: false, usage: { cameras: 4, members: 5 },
  },
  "gazipur-farm": {
    siteId: "gazipur-farm", plan: plans[1], status: "active", currentPeriodEnd: "2027-01-11T00:00:00.000Z",
    packs: [bought("si-2", packs[0]), bought("si-3", packs[1])], endsAtPeriodEnd: false, usage: { cameras: 2, members: 2 },
  },
};

export const invoices: Invoice[] = [
  { id: "iv-12", siteId: "uttara-home", number: "VG-2026-0012", status: "open", currency: "BDT", totalMinor: 149_900,
    periodStart: "2026-12-02T00:00:00.000Z", periodEnd: "2027-01-02T00:00:00.000Z", issuedAt: "2026-12-02T00:00:00.000Z",
    dueAt: "2026-12-16T00:00:00.000Z", paidAt: null, lines: [{ label: "Standard plan, 1 month", amountMinor: 149_900 }] },
  { id: "iv-08", siteId: "uttara-home", number: "VG-2026-0008", status: "paid", currency: "BDT", totalMinor: 149_900,
    periodStart: "2026-11-02T00:00:00.000Z", periodEnd: "2026-12-02T00:00:00.000Z", issuedAt: "2026-11-02T00:00:00.000Z",
    dueAt: "2026-11-16T00:00:00.000Z", paidAt: "2026-11-05T09:00:00.000Z", lines: [{ label: "Standard plan, 1 month", amountMinor: 149_900 }] },
  { id: "iv-03", siteId: "uttara-home", number: "VG-2026-0003", status: "paid", currency: "BDT", totalMinor: 49_900,
    periodStart: "2026-10-02T00:00:00.000Z", periodEnd: "2026-11-02T00:00:00.000Z", issuedAt: "2026-10-02T00:00:00.000Z",
    dueAt: "2026-10-16T00:00:00.000Z", paidAt: "2026-10-03T10:00:00.000Z", lines: [{ label: "Basic plan, 1 month", amountMinor: 49_900 }] },
  { id: "iv-14", siteId: "gazipur-farm", number: "VG-2026-0014", status: "open", currency: "BDT", totalMinor: 179_900,
    periodStart: "2026-12-11T00:00:00.000Z", periodEnd: "2027-01-11T00:00:00.000Z", issuedAt: "2026-12-09T00:00:00.000Z",
    dueAt: "2026-12-23T00:00:00.000Z", paidAt: null,
    lines: [{ label: "Standard plan, 1 month", amountMinor: 149_900 }, { label: "Farm pack", amountMinor: 30_000 }] },
];

export const conversations: Record<string, Conversation> = {
  "uttara-home": { id: "cv-1", title: "Rahim's House team", unread: 2 },
  "gazipur-farm": { id: "cv-2", title: "Green Valley Farm team", unread: 0 },
};

export const messages: Record<string, Message[]> = {
  "cv-1": [
    { id: "ms-1", author: "VisionGuard", authorRole: "system", body: "Incident: someone waited at the gate for 4 minutes.", at: ago(95), mine: false, system: true },
    { id: "ms-2", author: "Karim Mia", authorRole: "Guard", body: "I'm checking the gate now.", at: ago(93), mine: false },
    { id: "ms-3", author: "Karim Mia", authorRole: "Guard", body: "Delivery rider waiting for a call. All fine.", at: ago(89), mine: false },
    { id: "ms-4", author: "Rahim Uddin", authorRole: "Owner", body: "Thanks Karim. Please lock the side door after 10 pm.", at: ago(85), mine: true },
    { id: "ms-5", author: "VisionGuard", authorRole: "system", body: "Incident: person on the side walkway (risk 70).", at: ago(6), mine: false, system: true },
    { id: "ms-6", author: "Nasrin Akter", authorRole: "Manager", body: "Is that our driver again?", at: ago(4), mine: false },
  ],
  "cv-2": [
    { id: "ms-21", author: "Abdul Kader", authorRole: "Guard", body: "Fixed the gate latch today.", at: ago(60 * 7), mine: false },
  ],
};

export const sessions: Session[] = [
  { id: "ss-1", device: "Chrome on Windows", location: "Dhaka, Bangladesh", lastUsedAt: ago(0), current: true },
  { id: "ss-2", device: "VisionGuard on Android (Pixel 7)", location: "Dhaka, Bangladesh", lastUsedAt: ago(40), current: false },
  { id: "ss-3", device: "Safari on iPad", location: "Gazipur, Bangladesh", lastUsedAt: ago(60 * 24 * 6), current: false },
];

export const endpoints: Endpoint[] = [
  { id: "ep-wp-1", kind: "webpush", label: "Chrome on Windows", createdAt: "2026-09-02T05:00:00.000Z" },
  { id: "ep-tg-1", kind: "telegram", label: "Telegram @rahim_uttara", createdAt: "2026-09-03T08:00:00.000Z" },
];

export const tickets: Ticket[] = [
  {
    id: "tk-301", subject: "Walkway alert fires for our own driver", category: "false_alarm", priority: "normal", status: "in_progress",
    requester: "Rahim Uddin", siteName: "Rahim's House, Uttara", createdAt: ago(60 * 26), updatedAt: ago(60 * 3),
    messages: [
      { author: "Rahim Uddin", staff: false, body: "Our driver parks on the walkway every night and the alert fires each time. Can I stop this?", at: ago(60 * 26) },
      { author: "Farhana (Support)", staff: true, body: "You can mark these as false alarm with reason “authorized person”. We are also adding a quiet window per zone.", at: ago(60 * 3) },
    ],
  },
  {
    id: "tk-298", subject: "Invoice shows Basic instead of Standard", category: "billing", priority: "low", status: "resolved",
    requester: "Rahim Uddin", siteName: "Rahim's House, Uttara", createdAt: ago(60 * 24 * 9), updatedAt: ago(60 * 24 * 8),
    messages: [
      { author: "Rahim Uddin", staff: false, body: "October invoice still says Basic.", at: ago(60 * 24 * 9) },
      { author: "Farhana (Support)", staff: true, body: "October was before your upgrade, so it is correct. November shows Standard.", at: ago(60 * 24 * 8) },
    ],
  },
  {
    id: "tk-305", subject: "Need a custom pack for a fish farm", category: "feature_request", priority: "high", status: "open",
    requester: "Mostafa Kamal", siteName: "Kamal Fisheries, Mymensingh", createdAt: ago(60 * 5), updatedAt: ago(60 * 5),
    messages: [{ author: "Mostafa Kamal", staff: false, body: "We need alerts when someone goes near the pond at night. Can you quote?", at: ago(60 * 5) }],
  },
  {
    id: "tk-306", subject: "Camera keeps going offline", category: "bug", priority: "urgent", status: "waiting_customer",
    requester: "Shirin Sultana", siteName: "Sultana Fashion House, Mirpur", createdAt: ago(60 * 30), updatedAt: ago(60 * 2),
    messages: [
      { author: "Shirin Sultana", staff: false, body: "The shop floor camera drops every hour.", at: ago(60 * 30) },
      { author: "Farhana (Support)", staff: true, body: "Please send a photo of the router lights and the gateway screen.", at: ago(60 * 2) },
    ],
  },
];

export const exportsList: ExportJob[] = [
  { id: "ex-32", reportType: "alerts", status: "running", requestedAt: ago(3), expiresAt: null },
  { id: "ex-31", reportType: "incidents", status: "ready", requestedAt: ago(60 * 26), expiresAt: ago(-60 * 24 * 6) },
  { id: "ex-30", reportType: "incidents", status: "failed", requestedAt: ago(60 * 24 * 4), expiresAt: null },
];

export const recordings: Recording[] = [
  { id: "rc-1", cameraId: "cam-walk", kind: "clip", startedAt: ago(6), durationS: 42, incidentId: "inc-1042", image: PERSON, video: null },
  { id: "rc-2", cameraId: "cam-gate", kind: "clip", startedAt: ago(95), durationS: 260, incidentId: "inc-1040", image: EMPTY, video: null },
  { id: "rc-3", cameraId: "cam-walk", kind: "snapshot", startedAt: ago(120), durationS: null, incidentId: null, image: EMPTY, video: null },
  { id: "rc-4", cameraId: "cam-roof", kind: "clip", startedAt: ago(60 * 20), durationS: 75, incidentId: "inc-1039", image: EMPTY, video: null },
  { id: "rc-5", cameraId: "cam-walk", kind: "clip", startedAt: ago(60 * 27), durationS: 38, incidentId: "inc-1038", image: PERSON, video: null },
  { id: "rc-6", cameraId: "cam-shed", kind: "clip", startedAt: ago(15), durationS: 64, incidentId: "inc-2011", image: EMPTY, video: null },
];

/** People counted per hour in a zone today, against the weekly baseline. */
export const zoneMetrics: ZoneMetric[] = [
  0, 0, 0, 0, 0, 0.2, 0.8, 1.6, 2.4, 1.1, 0.6, 0.5, 0.9, 1.3,
].map((avgCount, i) => ({
  hour: `${String(i).padStart(2, "0")}:00`,
  avgCount,
  baseline: [0, 0, 0, 0, 0, 0.3, 0.9, 1.4, 1.9, 1.0, 0.7, 0.6, 0.8, 1.0][i],
}));

export const allUsers: User[] = [
  me,
  { ...me, id: "u-nasrin", name: "Nasrin Akter", email: "nasrin@demo.com", createdAt: "2026-09-10T04:00:00.000Z" },
  { ...me, id: "u-karim", name: "Karim Mia", email: "karim.guard@demo.com", createdAt: "2026-10-10T04:00:00.000Z" },
  { ...me, id: "u-mostafa", name: "Mostafa Kamal", email: "mostafa@kamalfish.com", twoFactorEnabled: true, createdAt: "2026-11-20T04:00:00.000Z" },
  { ...me, id: "u-shirin", name: "Shirin Sultana", email: "shirin@sultanafashion.com", status: "disabled", createdAt: "2026-11-01T04:00:00.000Z" },
  { ...me, id: "u-farhana", name: "Farhana Islam", email: "farhana@visionguard.app", role: "support", createdAt: "2026-08-01T04:00:00.000Z" },
  { ...me, id: "u-admin", name: "Iftekhar Bin Shoib", email: "admin@visionguard.app", role: "admin", twoFactorEnabled: true, createdAt: "2026-08-01T04:00:00.000Z" },
];

const adminSite = (
  id: string, name: string, kind: Site["kind"], plan: string, cameras: number, members: number, openIncidents: number, createdAt: string, status: Site["status"] = "active",
): AdminSiteDetail & AdminSite => ({
  id, name, kind, status, plan, subscriptionStatus: status === "suspended" ? "past_due" : "active", cameras, members, openIncidents, createdAt,
  recentIncidents: incidents.filter((i) => i.siteId === id).slice(0, 5).map(({ title, severity, status: s, startedAt }) => ({ title, severity, status: s, startedAt })),
});

export const adminSites = [
  adminSite("uttara-home", "Rahim's House, Uttara", "home", "Standard", 4, 5, 2, "2026-09-02T04:20:00.000Z"),
  adminSite("gazipur-farm", "Green Valley Farm, Gazipur", "farm", "Standard", 2, 2, 1, "2026-10-11T06:00:00.000Z"),
  adminSite("kamal-fish", "Kamal Fisheries, Mymensingh", "farm", "Basic", 2, 1, 0, "2026-11-20T05:00:00.000Z"),
  adminSite("sultana-shop", "Sultana Fashion House, Mirpur", "shop", "Pro", 11, 6, 0, "2026-11-01T05:00:00.000Z", "suspended"),
  adminSite("rupayan-site", "Rupayan Tower site, Bashundhara", "construction", "Pro", 18, 14, 4, "2026-10-20T05:00:00.000Z"),
];

export const audit: AuditEntry[] = [
  { id: "au-1", actor: "Iftekhar Bin Shoib (Admin)", action: "Suspended site", target: "Sultana Fashion House, Mirpur", at: ago(60 * 22) },
  { id: "au-2", actor: "Farhana Islam (Support)", action: "Replied to ticket", target: "tk-306", at: ago(120) },
  { id: "au-3", actor: "Rahim Uddin", action: "Changed plan to Standard", target: "Rahim's House, Uttara", at: ago(60 * 24 * 37) },
  { id: "au-4", actor: "Rahim Uddin", action: "Invited member", target: "tanvir@demo.com", at: ago(60 * 5) },
  { id: "au-5", actor: "Iftekhar Bin Shoib (Admin)", action: "Added custom pack", target: "Kamal Fisheries, Mymensingh", at: ago(60 * 4) },
];

export const feedback: Feedback[] = [
  { id: "fb-1", siteName: "Rahim's House, Uttara", label: "Person on walkway at night", verdict: "false_alarm", reason: "authorized_person", at: ago(60 * 27) },
  { id: "fb-2", siteName: "Rahim's House, Uttara", label: "Person near roof edge", verdict: "real", reason: null, at: ago(60 * 20) },
  { id: "fb-3", siteName: "Rupayan Tower site, Bashundhara", label: "No helmet on site", verdict: "real", reason: null, at: ago(60 * 9) },
  { id: "fb-4", siteName: "Green Valley Farm, Gazipur", label: "Cattle outside at night", verdict: "false_alarm", reason: "light_or_shadow", at: ago(60 * 30) },
  { id: "fb-5", siteName: "Rupayan Tower site, Bashundhara", label: "No helmet on site", verdict: "false_alarm", reason: "wrong_object", at: ago(60 * 12) },
];

export const metrics = {
  revenue: [
    { month: "Aug", bdt: 0 }, { month: "Sep", bdt: 12_480 }, { month: "Oct", bdt: 41_970 },
    { month: "Nov", bdt: 96_360 }, { month: "Dec", bdt: 58_970 },
  ],
  subscriptions: {
    byPlan: [{ label: "Basic", n: 14 }, { label: "Standard", n: 22 }, { label: "Pro", n: 6 }],
    packs: [{ label: "Shop", n: 7 }, { label: "Farm", n: 5 }, { label: "Construction", n: 3 }, { label: "Workplace", n: 2 }],
  },
  usage: [
    { label: "People with an account", value: "118" }, { label: "Active sites", value: "42" }, { label: "Cameras online", value: "204 of 219" },
    { label: "Incidents in 24 hours", value: "61" }, { label: "Alerts in 24 hours", value: "38" }, { label: "Open tickets", value: "3" },
  ],
  health: [
    { name: "PostgreSQL", status: "ok", detail: "Answered in 12 ms" },
    { name: "Redis", status: "ok", detail: "Answered" },
    { name: "Incident queue", status: "ok", detail: "0 waiting, 0 failed" },
    { name: "Delivery queue", status: "warn", detail: "0 waiting, 2 failed" },
  ] as HealthCheck[],
};
