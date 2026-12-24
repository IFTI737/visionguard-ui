"use client";

import { LoaderCircle } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { updateProfile } from "@/resources/user/service/user.actions";

export function ProfileForm({ me }: { me: { name: string; email: string } }) {
  const { pending, error, run } = useAction("Profile saved.");
  return (
    <form className="max-w-2xl" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => updateProfile(form)); }}>
      <Panel>
        <div className="grid gap-4">
          {error && <FormError>{error}</FormError>}
          <Field label="Full name" htmlFor="pn"><Input id="pn" name="name" defaultValue={me.name} autoComplete="name" required minLength={2} maxLength={80} /></Field>
          <Field label="Email" htmlFor="pe" hint="It is your login, so it can’t be changed yet."><Input id="pe" defaultValue={me.email} disabled /></Field>
        </div>
        <div className="mt-5"><Button type="submit" disabled={pending}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Save changes</Button></div>
      </Panel>
    </form>
  );
}
