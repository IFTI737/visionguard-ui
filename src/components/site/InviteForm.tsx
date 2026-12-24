"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, Input, Checkbox } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { LoaderCircle } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { inviteMember } from "@/resources/site/service/site.actions";
import { ROLE_PRESETS, type SiteRole } from "@/lib/permissions";

const ROLES: { role: Exclude<SiteRole, "owner">; label: string; body: string }[] = [
  { role: "manager", label: "Manager", body: "Runs the site day to day: cameras, zones, rules and members. No billing." },
  { role: "guard", label: "Guard", body: "Watches live, handles incidents, sends and receives alerts, uses chat." },
  { role: "viewer", label: "Viewer", body: "Sees live view and incidents and gets alerts. Can't change anything." },
];

export function InviteForm({ siteId, areas }: { siteId: string; areas: { id: string; name: string }[] }) {
  const router = useRouter();
  const { pending, error, run, dialog } = useAction("Invitation sent.");
  const [role, setRole] = useState<Exclude<SiteRole, "owner">>("guard");
  return (
    <form className="flex max-w-3xl flex-col gap-6"
      onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => inviteMember(siteId, form)); }}>
      {error && <FormError>{error}</FormError>}
      <input type="hidden" name="areaCount" value={areas.length} />
      <Panel title="Who">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Name" htmlFor="in"><Input id="in" name="displayName" placeholder="Tanvir Hasan" required minLength={2} maxLength={80} /></Field></div>
          <Field label="Email" htmlFor="ie" hint="The email of their VisionGuard account."><Input id="ie" name="email" type="email" required /></Field>
          <Field label="Mobile number (optional)" htmlFor="ip" hint="Needed if they should get phone calls."><Input id="ip" name="phone" type="tel" placeholder="01711 000111" /></Field>
        </div>
      </Panel>
      <Panel title="Role">
        <fieldset className="grid gap-3 sm:grid-cols-3">
          <legend className="sr-only">Role</legend>
          {ROLES.map((r) => (
            <label key={r.role} className={`cursor-pointer rounded-panel border p-4 ${role === r.role ? "border-brand bg-brand-tint/50 ring-1 ring-brand" : "border-line hover:border-line-strong"}`}>
              <input type="radio" name="role" value={r.role} checked={role === r.role} onChange={() => setRole(r.role)} className="sr-only" />
              <span className="block font-semibold text-ink">{r.label}</span>
              <span className="mt-1 block text-sm text-muted">{r.body}</span>
              <span className="mt-2 block text-2xs text-ink-2">{ROLE_PRESETS[r.role].length} permissions</span>
            </label>
          ))}
        </fieldset>
      </Panel>
      <Panel title="Areas" description="Leave all ticked to give access to every area.">
        <div className="grid gap-x-6 sm:grid-cols-2">
          {areas.map((a) => <Checkbox key={a.id} name="areaIds" value={a.id} label={a.name} defaultChecked />)}
        </div>
      </Panel>
      <div className="flex gap-2"><Button type="submit" disabled={pending}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Send invitation</Button><Button variant="ghost" onClick={() => router.back()}>Cancel</Button></div>
      {dialog}
    </form>
  );
}
