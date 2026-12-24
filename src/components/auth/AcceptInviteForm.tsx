"use client";

import { useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { isLive } from "@/lib/data-source";
import { useSession } from "@/lib/session";
import { acceptInvite } from "@/resources/site/service/site.actions";

/** The email carries a code; the link in it fills the code in already. */
export function AcceptInviteForm() {
  const token = useSearchParams().get("token") ?? (isLive ? "" : "fvqeIPhuDa5HXj86");
  const signIn = useSession((s) => s.signIn);
  const { pending, error, run } = useAction();
  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); if (!isLive) signIn("guard"); run(() => acceptInvite(form)); }}>
      {error && <FormError>{error}</FormError>}
      <Field label="Invitation code" htmlFor="token" hint="It is in the email you got."><Input id="token" name="token" defaultValue={token} required className="font-mono" /></Field>
      <Button type="submit" size="lg" className="mt-1 rounded-full" disabled={pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Accept and open the site
      </Button>
    </form>
  );
}
