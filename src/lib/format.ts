import { DEMO_NOW, isLive } from "@/lib/data-source";

/** The demo data is frozen at one moment, so "6 min ago" stays true. The real app uses the real clock. */
export const nowMs = () => (isLive ? Date.now() : Date.parse(DEMO_NOW));

const dhaka = "Asia/Dhaka";

export function money(minor: number) {
  return `Tk ${(minor / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function dateTime(iso: string | null) {
  if (!iso) return "Never";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: dhaka, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true,
  }).format(new Date(iso));
}

export function dateOnly(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-GB", { timeZone: dhaka, day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

export function clock(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: dhaka, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).format(new Date(iso));
}

/** "6 min ago" */
export function ago(iso: string | null) {
  if (!iso) return "Never";
  const min = Math.round((nowMs() - Date.parse(iso)) / 60_000);
  if (min < 1) return "Just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

export function seconds(s: number) {
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} min ${r} s` : `${m} min`;
}

export const humanize = (v: string) => (v.charAt(0).toUpperCase() + v.slice(1)).replace(/_/g, " ");
