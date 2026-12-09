"use client";

import { useRouter } from "next/navigation";
import { Field, Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { toast } from "@/components/ui/Toast";
import { DialogButton } from "@/components/ui/Actions";

export function SiteSettingsForm({ site, managers }: { site: { name: string; address: string; kind: string; sensitivity: number }; managers: string[] }) {
  const router = useRouter();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <form onSubmit={(e) => { e.preventDefault(); toast("Site settings saved."); }}>
        <Panel title="About this site">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Name" htmlFor="sn"><Input id="sn" defaultValue={site.name} /></Field></div>
            <div className="sm:col-span-2"><Field label="Address" htmlFor="sa"><Input id="sa" defaultValue={site.address} /></Field></div>
            <Field label="Kind of site" htmlFor="sk"><Select id="sk" defaultValue={site.kind}>
              {["home", "farm", "shop", "construction", "workplace", "other"].map((k) => <option key={k} value={k}>{k[0].toUpperCase() + k.slice(1)}</option>)}
            </Select></Field>
            <Field label="Sensitivity" htmlFor="ss" hint="Higher means more alerts and more false alarms.">
              <Select id="ss" defaultValue={String(site.sensitivity)}>
                <option value="1">1 · Fewest alerts</option><option value="2">2</option><option value="3">3 · Balanced</option><option value="4">4</option><option value="5">5 · Most alerts</option>
              </Select>
            </Field>
          </div>
          <div className="mt-5"><Button type="submit">Save changes</Button></div>
        </Panel>
      </form>
      <Panel title="Transfer ownership" description="The new owner gets billing and can remove you. You become a manager.">
        <DialogButton variant="secondary" label="Transfer ownership" title="Transfer this site" submit="Transfer" danger done="Ownership transferred."
          fields={[{ name: "to", label: "New owner", type: "select", options: managers.length ? managers : ["No active managers yet"] }]} />
      </Panel>
      <Panel title="Delete site" description="Stops all monitoring, removes cameras, zones, incidents and recordings. This can't be undone.">
        <Button variant="danger" onClick={() => { if (window.confirm(`Delete ${site.name}? This can't be undone.`)) { toast("Site deleted."); router.push("/sites"); } }}>
          Delete site
        </Button>
      </Panel>
    </div>
  );
}
