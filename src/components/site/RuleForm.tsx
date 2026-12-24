"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { ActionButton, FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { KeyValue, Panel } from "@/components/ui/Panel";
import type { Rule, RuleTemplate } from "@/lib/api/types";
import { SEVERITY_OPTIONS } from "@/lib/options";
import { createRule, deleteRule, updateRule } from "@/resources/rule/service/rule.actions";

/** New rule: pick what and where. Existing rule: those two are fixed, everything else can change. */
export function RuleForm({ siteId, rule, where, templates = [], zones = [] }: {
  siteId: string; rule?: Rule; where?: string; templates?: RuleTemplate[]; zones?: { id: string; label: string }[];
}) {
  const router = useRouter();
  const [template, setTemplate] = useState(templates[0]?.code ?? "");
  const { pending, error, run } = useAction(rule ? "Rule saved." : "Rule added. It is watching now.");
  const chosen = templates.find((t) => t.code === template);
  return (
    <form className="flex max-w-3xl flex-col gap-6" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => (rule ? updateRule(siteId, rule.id, form) : createRule(siteId, form))); }}>
      {error && <FormError>{error}</FormError>}
      <Panel title="What to watch for">
        {rule ? <KeyValue rows={[["Looks for", rule.watches], ["Where", where]]} /> : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Problem" htmlFor="rt" hint={chosen?.description}><Select id="rt" name="templateCode" value={template} onChange={(e) => setTemplate(e.target.value)}>{templates.map((t) => <option key={t.code} value={t.code}>{t.name}</option>)}</Select></Field>
            <Field label="Zone" htmlFor="rz"><Select id="rz" name="zoneId">{zones.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}</Select></Field>
          </div>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="rn"><Input id="rn" name="name" defaultValue={rule?.name} placeholder="Person on the walkway at night" required minLength={2} maxLength={80} /></Field>
          <Field label="Severity" htmlFor="rs" hint="High and critical can lead to a phone call."><Select id="rs" name="severity" defaultValue={rule?.severity ?? "high"}>{SEVERITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select></Field>
        </div>
      </Panel>
      <Panel title="When it applies">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="From" htmlFor="rf" hint="Leave both empty to watch day and night."><Input id="rf" name="from" type="time" defaultValue={rule?.schedule?.from} /></Field>
          <Field label="To" htmlFor="rto" hint="22:00 to 06:00 runs through the night."><Input id="rto" name="to" type="time" defaultValue={rule?.schedule?.to} /></Field>
          <Field label="Must last (seconds)" htmlFor="rsu" hint="Ignores somebody who only walks past."><Input id="rsu" name="sustainS" type="number" min={0} max={86400} defaultValue={rule?.sustainS ?? 5} /></Field>
          <Field label="Quiet time afterwards (seconds)" htmlFor="rc" hint="The same problem in this time joins the same incident."><Input id="rc" name="cooldownS" type="number" min={0} max={86400} defaultValue={rule?.cooldownS ?? 300} /></Field>
          {rule && <div className="sm:col-span-2"><Checkbox name="enabled" label="This rule is on" defaultChecked={rule.enabled} /></div>}
        </div>
      </Panel>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}{rule ? "Save rule" : "Add rule"}</Button>
        <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
        {rule && <ActionButton variant="ghost" className="ml-auto text-danger hover:bg-danger-tint hover:text-danger" label="Delete rule" done="Rule deleted." action={deleteRule.bind(null, siteId, rule.id)} confirm={{ title: `Delete “${rule.name}”?`, body: "This problem will no longer be watched. Old incidents stay.", button: "Delete rule" }} />}
      </div>
    </form>
  );
}
