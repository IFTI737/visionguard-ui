"use client";

import { useRouter } from "next/navigation";
import { Field, Input, Select, Checkbox } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { Panel } from "@/components/ui/Panel";

interface Opt { id: string; label: string; hint?: string }

export function RuleForm({
  siteId, templates, zones, initial,
}: {
  siteId: string;
  templates: Opt[];
  zones: Opt[];
  initial?: { name: string; templateId: string; zoneId: string; severity: string; from?: string; to?: string; sustainS: number; cooldownS: number; enabled: boolean };
}) {
  const router = useRouter();
  const v = initial ?? { name: "", templateId: templates[0]?.id, zoneId: zones[0]?.id, severity: "high", from: "18:00", to: "06:00", sustainS: 3, cooldownS: 300, enabled: true };
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); toast(initial ? "Rule saved." : "Rule created. It starts watching now."); router.push(`/sites/${siteId}/rules`); }}
      className="flex max-w-3xl flex-col gap-6"
    >
      <Panel title="What to watch for">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Rule name" htmlFor="rn"><Input id="rn" defaultValue={v.name} placeholder="Person on walkway at night" required /></Field></div>
          <Field label="Template" htmlFor="rt" hint="Templates come from the packs on your plan.">
            <Select id="rt" defaultValue={v.templateId}>{templates.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</Select>
          </Field>
          <Field label="Zone" htmlFor="rz">
            <Select id="rz" defaultValue={v.zoneId}>{zones.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}</Select>
          </Field>
          <Field label="Severity" htmlFor="rs" hint="High and critical can lead to a phone call.">
            <Select id="rs" defaultValue={v.severity}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
            </Select>
          </Field>
        </div>
      </Panel>
      <Panel title="When it applies">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="From" htmlFor="rf" hint="Dhaka time. Leave both empty for all day."><Input id="rf" type="time" defaultValue={v.from} /></Field>
          <Field label="To" htmlFor="rto"><Input id="rto" type="time" defaultValue={v.to} /></Field>
          <Field label="Must last at least (seconds)" htmlFor="rsu" hint="Stops a person walking past from firing it."><Input id="rsu" type="number" min={0} defaultValue={v.sustainS} /></Field>
          <Field label="Quiet time after an alert (seconds)" htmlFor="rc"><Input id="rc" type="number" min={0} defaultValue={v.cooldownS} /></Field>
          <div className="sm:col-span-2"><Checkbox label="Rule is on" defaultChecked={v.enabled} /></div>
        </div>
      </Panel>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">{initial ? "Save rule" : "Create rule"}</Button>
        <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
        {initial && (
          <Button variant="ghost" className="ml-auto text-danger hover:bg-danger-tint hover:text-danger"
            onClick={() => { if (window.confirm("Delete this rule?")) { toast("Rule deleted."); router.push(`/sites/${siteId}/rules`); } }}>
            Delete rule
          </Button>
        )}
      </div>
    </form>
  );
}
