"use client";

import { Panel, KeyValue } from "@/components/ui/Panel";
import { Checkbox, Field, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { toast } from "@/components/ui/Toast";
import { usePersona } from "@/lib/session";
import { ROLE_LABEL, ROLE_PRESETS } from "@/lib/permissions";
import { useHydrated } from "@/lib/useHydrated";

export function MyMembership() {
  const p = usePersona();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return (
    <div className="grid max-w-5xl gap-6 lg:grid-cols-2">
      <Panel title="Your access">
        <KeyValue rows={[["Name", p.name], ["Role", ROLE_LABEL[p.siteRole]], ["Areas", "All areas"]]} />
        <div className="mt-4 flex flex-wrap gap-1.5">
          {ROLE_PRESETS[p.siteRole].map((perm) => <Badge key={perm}>{perm}</Badge>)}
        </div>
      </Panel>
      <form onSubmit={(e) => { e.preventDefault(); toast("Alert settings saved."); }}>
        <Panel title="How you get alerts">
          <div className="flex flex-col gap-1">
            <Checkbox label="In the app" defaultChecked />
            <Checkbox label="Browser notifications" defaultChecked />
            <Checkbox label="Telegram" defaultChecked />
            <Checkbox label="Phone calls for urgent alerts" defaultChecked={p.siteRole !== "viewer"} />
          </div>
          <div className="mt-4"><Field label="Quiet hours" htmlFor="qh" hint="Only critical alerts reach you during these hours.">
            <Select id="qh" defaultValue="none"><option value="none">None</option><option>23:00 to 07:00</option><option>00:00 to 06:00</option></Select>
          </Field></div>
          <div className="mt-5"><Button type="submit">Save</Button></div>
        </Panel>
      </form>
    </div>
  );
}
