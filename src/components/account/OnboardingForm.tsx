"use client";

import { useState } from "react";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { LoaderCircle } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { createSite } from "@/resources/site/service/site.actions";
import { money } from "@/lib/format";

const KINDS = [
  { v: "home", l: "Home", b: "House, flat or building" },
  { v: "farm", l: "Farm", b: "Cattle, poultry, fish" },
  { v: "shop", l: "Shop", b: "Store or showroom" },
  { v: "construction", l: "Construction", b: "Building site" },
  { v: "workplace", l: "Workplace", b: "Office or factory" },
  { v: "other", l: "Something else", b: "" },
];

export function OnboardingForm({ plans }: { plans: { code: string; name: string; price: number; cameras: number }[] }) {
  const { pending, error, run } = useAction("Your site is ready. It is free for 14 days.");
  const [kind, setKind] = useState("home");
  const [plan, setPlan] = useState("standard");
  return (
    <form className="flex max-w-3xl flex-col gap-6"
      onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => createSite(form)); }}>
      {error && <FormError>{error}</FormError>}
      <Panel title="The place">
        <div className="grid gap-4">
          <Field label="Site name" htmlFor="on"><Input id="on" name="name" placeholder="Our house in Uttara" required minLength={2} maxLength={80} /></Field>
          <Field label="Address" htmlFor="oa"><Input id="oa" name="address" autoComplete="street-address" placeholder="House 12, Road 7, Sector 4, Uttara, Dhaka" /></Field>
        </div>
      </Panel>
      <Panel title="What kind of place is it?" description="You can add rules for farms, shops and building sites later.">
        <fieldset className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <legend className="sr-only">Kind of site</legend>
          {KINDS.map((k) => (
            <label key={k.v} className={`cursor-pointer rounded-panel border px-3.5 py-3 ${kind === k.v ? "border-brand ring-1 ring-brand" : "border-line hover:border-line-strong"}`}>
              <input type="radio" name="kind" value={k.v} className="sr-only" checked={kind === k.v} onChange={() => setKind(k.v)} />
              <span className="block text-sm font-medium text-ink">{k.l}</span>
              {k.b && <span className="block text-2xs text-muted">{k.b}</span>}
            </label>
          ))}
        </fieldset>
      </Panel>
      <Panel title="Plan" description="Free for 14 days. No payment now.">
        <fieldset className="grid gap-2 sm:grid-cols-3">
          <legend className="sr-only">Plan</legend>
          {plans.map((p) => (
            <label key={p.code} className={`cursor-pointer rounded-panel border px-3.5 py-3 ${plan === p.code ? "border-brand ring-1 ring-brand" : "border-line hover:border-line-strong"}`}>
              <input type="radio" name="plan" value={p.code} className="sr-only" checked={plan === p.code} onChange={() => setPlan(p.code)} />
              <span className="block text-sm font-medium text-ink">{p.name}</span>
              <span className="block text-2xs text-muted">{money(p.price)} a month, {p.cameras} cameras</span>
            </label>
          ))}
        </fieldset>
      </Panel>
      <div><Button type="submit" size="lg" disabled={pending}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Create site</Button></div>
    </form>
  );
}
