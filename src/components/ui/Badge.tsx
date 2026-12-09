import type { Severity } from "@/lib/api";

type Tone = "neutral" | "brand" | "danger" | "warn" | "success" | "night";

const tones: Record<Tone, string> = {
  neutral: "bg-pale text-ink-2 ring-line",
  brand: "bg-brand-tint text-brand-dark ring-brand/20",
  danger: "bg-danger-tint text-danger ring-danger/20",
  warn: "bg-warn-tint text-warn ring-warn-fill/30",
  success: "bg-success-tint text-success ring-success/20",
  night: "bg-night text-white ring-night",
};

export function Badge({ tone = "neutral", children, dot = false }: { tone?: Tone; children: React.ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-ctl px-2 py-0.5 text-2xs font-medium ring-1 ring-inset ${tones[tone]}`}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const severityTone: Record<Severity, Tone> = { low: "neutral", medium: "warn", high: "danger", critical: "danger" };
export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <Badge tone={severityTone[severity]} dot>
      {severity === "critical" ? "Critical" : severity.charAt(0).toUpperCase() + severity.slice(1)}
    </Badge>
  );
}

/** One map for every status word in the product, so the same word always has the same colour. */
const statusMap: Record<string, [Tone, string]> = {
  open: ["danger", "Open"],
  acknowledged: ["brand", "Acknowledged"],
  resolved: ["success", "Resolved"],
  false_alarm: ["neutral", "False alarm"],
  active: ["success", "Active"],
  exhausted: ["danger", "No one answered"],
  cancelled: ["neutral", "Cancelled"],
  online: ["success", "Online"],
  offline: ["danger", "Offline"],
  pending: ["warn", "Waiting to pair"],
  no_signal: ["danger", "No signal"],
  tampered: ["danger", "Blocked"],
  disabled: ["neutral", "Off"],
  invited: ["warn", "Invited"],
  removed: ["neutral", "Removed"],
  paid: ["success", "Paid"],
  draft: ["neutral", "Draft"],
  void: ["neutral", "Void"],
  in_progress: ["brand", "In progress"],
  waiting_customer: ["warn", "Waiting for customer"],
  closed: ["neutral", "Closed"],
  done: ["success", "Ready"],
  running: ["brand", "Running"],
  queued: ["neutral", "Queued"],
  failed: ["danger", "Failed"],
  suspended: ["danger", "Suspended"],
  blocked: ["danger", "Blocked"],
  armed: ["success", "Watching"],
  paused: ["warn", "Paused"],
};

export function StatusBadge({ status }: { status: string }) {
  const [tone, label] = statusMap[status] ?? ["neutral", status];
  return <Badge tone={tone} dot={tone !== "neutral"}>{label}</Badge>;
}
