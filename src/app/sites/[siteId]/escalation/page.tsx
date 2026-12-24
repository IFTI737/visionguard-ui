import type { Metadata } from "next";
import { listPolicies } from "@/lib/api";
import { seconds } from "@/lib/format";
import { SEVERITY_OPTIONS } from "@/lib/options";
import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { Badge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { createPolicy, deletePolicy, sendTestAlert, updatePolicy } from "@/resources/alert/service/alert.actions";

export const metadata: Metadata = { title: "Escalation" };
const CHANNEL = { inapp: "App", webpush: "Browser", telegram: "Telegram", call: "Phone call" };
const WAITS = [{ value: "60", label: "1 minute" }, { value: "120", label: "2 minutes" }, { value: "300", label: "5 minutes" }];

export default async function EscalationPage({ params }: PageProps<"/sites/[siteId]/escalation">) {
  const { siteId } = await params;
  const policies = await listPolicies(siteId);
  const severity = (value = "high") => ({ name: "minSeverity", label: "Phone calls only for alerts at or above", type: "select" as const, options: SEVERITY_OPTIONS, defaultValue: value });
  return (
    <RequirePermission perm="members.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Escalation" description="Who is told first, and what happens when nobody answers."
        actions={<>
          <ActionButton label="Send a test alert" done="Test alert sent. See it under Alerts." action={sendTestAlert.bind(null, siteId)} />
          <DialogButton label="New policy" title="New policy" description="Everyone is told in the app first. Then the call list is phoned." submit="Add policy" done="Policy added." action={createPolicy.bind(null, siteId)}
            fields={[{ name: "name", label: "Name", required: true, minLength: 2, placeholder: "Night shift" }, severity(), { name: "waitS", label: "Wait before calling", type: "select", options: WAITS, defaultValue: "120" }]} />
        </>} />
      {policies.length === 0 && <Panel flush><EmptyState title="No policy yet" body="Without one, alerts stay inside the app." /></Panel>}
      <div className="flex flex-col gap-6">
        {policies.map((p) => (
          <Panel key={p.id} title={<span className="flex items-center gap-2">{p.name}{p.isDefault && <Badge tone="brand">Used for every alert</Badge>}</span>} description={`Phones people only for ${p.minSeverity} severity or higher.`}
            actions={<>
              <DialogButton size="sm" variant="ghost" label="Edit" title={`Edit ${p.name}`} submit="Save" done="Policy saved." action={updatePolicy.bind(null, siteId, p.id)} fields={[{ name: "name", label: "Name", defaultValue: p.name, required: true, minLength: 2 }, severity(p.minSeverity)]} />
              {!p.isDefault && <ActionButton size="sm" variant="ghost" label="Delete" done="Policy deleted." action={deletePolicy.bind(null, siteId, p.id)} confirm={{ title: `Delete ${p.name}?`, body: "Alerts will use the default policy instead.", button: "Delete policy" }} />}
            </>}>
            <ol className="flex flex-col md:flex-row">
              {p.steps.map((s, i) => (
                <li key={s.step} className="relative flex-1 border-l-2 border-line pb-6 pl-5 last:pb-0 md:border-t-2 md:border-l-0 md:pt-5 md:pr-6 md:pb-0 md:pl-0">
                  <span className={`absolute top-0 -left-[7px] size-3 rounded-full ring-4 ring-paper md:-top-[7px] md:left-0 ${s.channels.includes("call") ? "bg-danger" : "bg-brand"}`} aria-hidden />
                  <p className="text-2xs text-muted">{i === 0 ? "Right away" : `After ${seconds(s.afterS)} without an answer`}</p>
                  <p className="mt-1 font-medium text-ink">{s.channels.map((c) => CHANNEL[c]).join(", ")}</p>
                  <p className="text-sm text-muted">{s.target}</p>
                </li>
              ))}
            </ol>
          </Panel>
        ))}
      </div>
    </RequirePermission>
  );
}
