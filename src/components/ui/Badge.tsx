import type { Severity } from "@/lib/api";

type Tone = "neutral" | "brand" | "danger" | "warn" | "success";

const tones: Record<Tone, string> = {
  neutral: "bg-pale text-ink-2",
  brand: "bg-brand-tint text-brand-dark",
  danger: "bg-danger-tint text-danger",
  warn: "bg-warn-tint text-warn",
  success: "bg-success-tint text-success",
};
const dots: Record<Tone, string> = { neutral: "bg-line-strong", brand: "bg-brand", danger: "bg-danger", warn: "bg-warn-fill", success: "bg-success" };

export function Badge({ tone = "neutral", children, dot = false }: { tone?: Tone; children: React.ReactNode; dot?: boolean }) {
  if (dot) return <Dot tone={tone}>{children}</Dot>;
  return <span className={`inline-flex items-center rounded-ctl px-2 py-0.5 text-2xs font-medium whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}

/** A state in plain text with a coloured dot. Quiet on purpose: only things that need a person get a filled badge. */
function Dot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap text-ink-2">
      <span aria-hidden className={`size-2 shrink-0 rounded-full ${dots[tone]}`} />
      {children}
    </span>
  );
}

const LEVEL: Record<Severity, number> = { low: 1, medium: 2, high: 3, critical: 4 };
const LABEL: Record<Severity, string> = { low: "Low", medium: "Medium", high: "High", critical: "Critical" };

/** Severity as signal bars: how many are lit is readable without relying on colour. */
export function SeverityBadge({ severity }: { severity: Severity }) {
  const level = LEVEL[severity];
  const colour = level >= 3 ? "bg-danger" : level === 2 ? "bg-warn-fill" : "bg-muted";
  return (
    <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap text-ink-2">
      <span aria-hidden className="flex h-3.5 items-end gap-[2px]">
        {[1, 2, 3, 4].map((n) => <span key={n} className={`w-[3px] rounded-[1px] ${n <= level ? colour : "bg-line-strong"}`} style={{ height: `${25 * n}%` }} />)}
      </span>
      {LABEL[severity]}
    </span>
  );
}

/** One map for every status word in the product. The last value marks the ones that need a person. */
const statusMap: Record<string, [Tone, string, "act"?]> = {
  open: ["danger", "Open", "act"],
  acknowledged: ["brand", "Being checked"],
  resolved: ["success", "Resolved"],
  false_alarm: ["neutral", "False alarm"],
  active: ["success", "Active"],
  // an alert that is "active" is still waiting for somebody, so it has its own word
  alert_active: ["danger", "Waiting for an answer", "act"],
  alert_acknowledged: ["success", "Seen"],
  alert_exhausted: ["danger", "Nobody answered", "act"],
  alert_cancelled: ["neutral", "Cancelled"],
  cancelled: ["neutral", "Cancelled"],
  trialing: ["brand", "Free trial"],
  past_due: ["danger", "Payment late", "act"],
  online: ["success", "Online"],
  offline: ["danger", "Offline", "act"],
  pending: ["warn", "Waiting to connect"],
  no_signal: ["danger", "No signal", "act"],
  tampered: ["danger", "Covered or moved", "act"],
  disabled: ["neutral", "Off"],
  invited: ["warn", "Invited"],
  removed: ["neutral", "Removed"],
  unpaid: ["warn", "To pay", "act"],
  paid: ["success", "Paid"],
  draft: ["neutral", "Draft"],
  void: ["neutral", "Void"],
  in_progress: ["brand", "In progress"],
  waiting_customer: ["warn", "Waiting for customer"],
  closed: ["neutral", "Closed"],
  ready: ["success", "Ready"],
  running: ["brand", "Being made"],
  queued: ["neutral", "In the queue"],
  failed: ["danger", "Failed"],
  suspended: ["danger", "Suspended", "act"],
  armed: ["success", "Watching"],
  paused: ["warn", "Paused", "act"],
};

export function StatusBadge({ status }: { status: string }) {
  const [tone, label, act] = statusMap[status] ?? ["neutral", status.replace(/_/g, " ")];
  return act ? <Badge tone={tone}>{label}</Badge> : <Dot tone={tone}>{label}</Dot>;
}
