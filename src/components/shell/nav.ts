import {
  Activity, AlarmClock, Bell, BarChart3, Building2, Camera, Cpu, CreditCard, FileDown, Film, Gauge, HeartPulse,
  Inbox, KeyRound, LayoutGrid, LifeBuoy, ListChecks, MapPinned, MessagesSquare, MonitorPlay, Phone, ScrollText,
  Settings, ShieldAlert, ThumbsUp, UserCircle, Users, Waypoints, Wallet, BellRing,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Permission } from "@/lib/permissions";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  perm?: Permission;
  adminOnly?: boolean;
  exact?: boolean;
  /** Shows a number that needs attention, filled in by AppFrame. */
  count?: "incidents" | "alerts";
}
export interface NavGroup {
  label: string;
  items: NavItem[];
}

export function siteNav(siteId: string): NavGroup[] {
  const s = `/sites/${siteId}`;
  return [
    {
      label: "Monitor",
      items: [
        { label: "Overview", href: s, icon: LayoutGrid, exact: true },
        { label: "Live view", href: `${s}/live`, icon: MonitorPlay, perm: "live.view" },
        { label: "Incidents", href: `${s}/incidents`, icon: ShieldAlert, perm: "incidents.view", count: "incidents" },
        { label: "Alerts", href: `${s}/alerts`, icon: Bell, perm: "alerts.receive", count: "alerts" },
        { label: "Recordings", href: `${s}/recordings`, icon: Film, perm: "recordings.view" },
      ],
    },
    {
      label: "Set up",
      items: [
        { label: "Cameras", href: `${s}/cameras`, icon: Camera },
        { label: "Rules", href: `${s}/rules`, icon: ListChecks },
        { label: "Areas", href: `${s}/areas`, icon: MapPinned },
        { label: "Devices", href: `${s}/devices`, icon: Cpu, perm: "cameras.manage" },
      ],
    },
    {
      label: "Records",
      items: [
        { label: "Reports", href: `${s}/reports`, icon: BarChart3, perm: "reports.view" },
        { label: "Exports", href: `${s}/exports`, icon: FileDown, perm: "reports.view" },
      ],
    },
    {
      label: "Team",
      items: [
        { label: "Chat", href: `${s}/chat`, icon: MessagesSquare, perm: "chat.use" },
        { label: "Members", href: `${s}/members`, icon: Users, perm: "members.manage" },
        { label: "Call list", href: `${s}/members/call-list`, icon: Phone, perm: "members.manage" },
        { label: "Escalation", href: `${s}/escalation`, icon: Waypoints, perm: "members.manage" },
      ],
    },
    {
      label: "Site",
      items: [
        { label: "Billing", href: `${s}/billing`, icon: CreditCard, perm: "billing.manage" },
        { label: "Site settings", href: `${s}/settings`, icon: Settings, perm: "site.manage" },
        { label: "My alerts", href: `${s}/me`, icon: BellRing },
      ],
    },
  ];
}

export function siteTabs(siteId: string): NavItem[] {
  const s = `/sites/${siteId}`;
  return [
    { label: "Overview", href: s, icon: LayoutGrid, exact: true },
    { label: "Live", href: `${s}/live`, icon: MonitorPlay, perm: "live.view" },
    { label: "Incidents", href: `${s}/incidents`, icon: ShieldAlert, perm: "incidents.view", count: "incidents" },
    { label: "Alerts", href: `${s}/alerts`, icon: Bell, perm: "alerts.receive", count: "alerts" },
  ];
}

export const accountNav: NavGroup[] = [
  {
    label: "Account",
    items: [
      { label: "Profile", href: "/account", icon: UserCircle, exact: true },
      { label: "Security", href: "/account/security", icon: KeyRound },
      { label: "Sessions", href: "/account/sessions", icon: Activity },
      { label: "Notifications", href: "/account/notifications", icon: BellRing },
    ],
  },
  { label: "Help", items: [{ label: "Support tickets", href: "/support", icon: LifeBuoy }] },
  { label: "Sites", items: [{ label: "All my sites", href: "/sites", icon: Building2, exact: true }] },
];

export const adminNav: NavGroup[] = [
  {
    label: "Support",
    items: [
      { label: "Tickets", href: "/admin/tickets", icon: Inbox },
      { label: "Sites", href: "/admin/sites", icon: Building2 },
      { label: "Users", href: "/admin/users", icon: Users },
    ],
  },
  {
    label: "Platform",
    items: [
      { label: "Revenue", href: "/admin/metrics/revenue", icon: Wallet, adminOnly: true },
      { label: "Subscriptions", href: "/admin/metrics/subscriptions", icon: Gauge, adminOnly: true },
      { label: "Usage", href: "/admin/metrics/usage", icon: AlarmClock, adminOnly: true },
      { label: "Detection feedback", href: "/admin/feedback", icon: ThumbsUp, adminOnly: true },
      { label: "Audit log", href: "/admin/audit", icon: ScrollText, adminOnly: true },
      { label: "System health", href: "/admin/health", icon: HeartPulse, adminOnly: true },
    ],
  },
];
