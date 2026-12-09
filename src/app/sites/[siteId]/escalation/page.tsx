import type { Metadata } from "next";
import { listPolicies } from "@/lib/api";
import { humanize, seconds } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Badge, SeverityBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { DemoAction, DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Escalation" };
const CH = { inapp: "App", webpush: "Browser", telegram: "Telegram", call: "Phone call" };

export default async function EscalationPage({ params }: PageProps<"/sites/[siteId]/escalation">) {
  const { siteId } = await params;
  const policies = await listPolicies(siteId);
  return (
    <RequirePermission perm="members.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Escalation" description="What happens when an alert goes out, and what happens next if nobody answers."
        actions={<>
          <DemoAction label="Send a test alert" done="Test alert sent. Check your phone." />
          <DialogButton label="New policy" title="New escalation policy" submit="Create policy" done="Policy created."
            fields={[
              { name: "name", label: "Name", defaultValue: "Night shift" },
              { name: "sev", label: "Use for alerts at or above", type: "select", options: ["Medium", "High", "Critical"], defaultValue: "High" },
              { name: "wait", label: "Wait before calling", type: "select", options: ["1 minute", "2 minutes", "5 minutes"], defaultValue: "2 minutes" },
            ]} />
        </>} />
      <div className="flex flex-col gap-6">
        {policies.map((p) => (
          <Panel key={p.id} title={<span className="flex items-center gap-2">{p.name}{p.isDefault && <Badge tone="brand">Default</Badge>}</span>}
            description={<span className="inline-flex items-center gap-1.5">For alerts at or above <SeverityBadge severity={p.minSeverity} /></span>}
            actions={<DialogButton size="sm" variant="ghost" label="Edit" title={`Edit ${p.name}`} submit="Save" done="Policy saved."
              fields={[{ name: "name", label: "Name", defaultValue: p.name }]} />}>
            <ol className="flex flex-col gap-0 md:flex-row">
              {p.steps.map((s, i) => (
                <li key={s.step} className="relative flex-1 border-l-2 border-line pb-5 pl-5 last:pb-0 md:border-t-2 md:border-l-0 md:pt-5 md:pr-6 md:pb-0 md:pl-0">
                  <span className="absolute top-0 -left-[7px] size-3 rounded-full border-2 border-paper bg-brand md:-top-[7px] md:left-0" aria-hidden />
                  <p className="text-2xs text-muted">Step {s.step} · {i === 0 ? "right away" : `after ${seconds(s.afterS)} with no answer`}</p>
                  <p className="mt-1 font-medium text-ink">{s.channels.map((c) => CH[c]).join(", ")}</p>
                  <p className="text-sm text-muted">{humanize(s.target)}</p>
                </li>
              ))}
            </ol>
          </Panel>
        ))}
      </div>
    </RequirePermission>
  );
}
