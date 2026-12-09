/** Same names and presets as the backend (src/common/constants/permissions.ts). */
export const PERMISSIONS = [
  "site.manage",
  "billing.manage",
  "members.manage",
  "cameras.manage",
  "zones.manage",
  "rules.manage",
  "live.view",
  "recordings.view",
  "incidents.view",
  "incidents.manage",
  "alerts.send",
  "alerts.receive",
  "chat.use",
  "reports.view",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export type SiteRole = "owner" | "manager" | "guard" | "viewer";
export type PlatformRole = "customer" | "support" | "admin";

export const ROLE_PRESETS: Record<SiteRole, readonly Permission[]> = {
  owner: PERMISSIONS,
  manager: PERMISSIONS.filter((p) => p !== "billing.manage" && p !== "site.manage"),
  guard: ["live.view", "incidents.view", "incidents.manage", "alerts.send", "alerts.receive", "chat.use"],
  viewer: ["live.view", "incidents.view", "alerts.receive", "chat.use"],
};

export const ROLE_LABEL: Record<SiteRole, string> = {
  owner: "Owner",
  manager: "Manager",
  guard: "Guard",
  viewer: "Viewer",
};
