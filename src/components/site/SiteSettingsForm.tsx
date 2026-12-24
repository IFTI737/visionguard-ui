"use client";

import { LoaderCircle } from "lucide-react";
import { ActionButton, DialogButton, FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import type { Site } from "@/lib/api/types";
import { deleteSite, transferOwnership, updateSite } from "@/resources/site/service/site.actions";

export function SiteSettingsForm({ site, heirs }: { site: Site; heirs: { value: string; label: string }[] }) {
  const { pending, error, run } = useAction("Settings saved.");
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <form onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => updateSite(site.id, form)); }}>
        <Panel title="About this site">
          {error && <div className="mb-4"><FormError>{error}</FormError></div>}
          <div className="grid gap-4">
            <Field label="Name" htmlFor="sn"><Input id="sn" name="name" defaultValue={site.name} required minLength={2} maxLength={80} /></Field>
            <Field label="Address" htmlFor="sa"><Input id="sa" name="address" defaultValue={site.address} /></Field>
            <Field label="How easily should it alert?" htmlFor="ss" hint="More alerts also means more false alarms.">
              <Select id="ss" name="sensitivity" defaultValue={String(site.sensitivity)}><option value="1">Only when it is clearly serious</option><option value="2">Balanced</option><option value="3">At the smallest sign</option></Select>
            </Field>
            <Checkbox name="shareTrainingData" defaultChecked={site.shareTrainingData} label="Let VisionGuard learn from the false alarms I mark" />
          </div>
          <div className="mt-4"><Button type="submit" disabled={pending}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Save settings</Button></div>
        </Panel>
      </form>
      <Panel title="Hand this site to somebody else" description="They get billing and can remove you. You become a manager.">
        {heirs.length ? (
          <DialogButton variant="secondary" label="Choose a new owner" title="Choose a new owner" submit="Hand it over" danger done="The site has a new owner." action={transferOwnership.bind(null, site.id)} fields={[{ name: "memberId", label: "New owner", type: "select", options: heirs }]} />
        ) : <p className="text-sm text-muted">Invite somebody first. Only an active member can become the owner.</p>}
      </Panel>
      <Panel title="Delete this site" description="Monitoring stops and nobody can open it any more.">
        <ActionButton variant="danger" label="Delete site" done="Site deleted." action={deleteSite.bind(null, site.id)} confirm={{ title: `Delete ${site.name}?`, body: "Its cameras stop being watched at once. This can’t be undone from the app.", button: "Delete site" }} />
      </Panel>
    </div>
  );
}
