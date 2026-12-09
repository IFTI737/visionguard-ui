"use client";

import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { toast } from "@/components/ui/Toast";

export function ProfileForm({ me }: { me: { name: string; email: string; phone: string } }) {
  return (
    <form className="max-w-2xl" onSubmit={(e) => { e.preventDefault(); toast("Profile saved."); }}>
      <Panel>
        <div className="grid gap-4">
          <Field label="Full name" htmlFor="pn"><Input id="pn" defaultValue={me.name} autoComplete="name" /></Field>
          <Field label="Email" htmlFor="pe" hint="Email can't be changed yet."><Input id="pe" defaultValue={me.email} disabled /></Field>
          <Field label="Mobile number" htmlFor="pp" hint="Used for urgent alert calls."><Input id="pp" type="tel" defaultValue={me.phone} autoComplete="tel" /></Field>
        </div>
        <div className="mt-5"><Button type="submit">Save changes</Button></div>
      </Panel>
    </form>
  );
}
