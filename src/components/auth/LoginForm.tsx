"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Field, Input, PasswordInput } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { PERSONAS, homeFor, useSession, type DemoPersona } from "@/lib/session";

const QUICK: { persona: DemoPersona; label: string }[] = [
  { persona: "owner", label: "Owner" },
  { persona: "guard", label: "Guard" },
  { persona: "viewer", label: "Viewer" },
  { persona: "support", label: "Support" },
  { persona: "admin", label: "Admin" },
];

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const signIn = useSession((s) => s.signIn);

  function go(persona: DemoPersona) {
    signIn(persona);
    router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : homeFor(persona));
  }

  return (
    <>
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); go("owner"); }}>
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" autoComplete="email" defaultValue={PERSONAS.owner.email} />
        </Field>
        <Field label="Password" htmlFor="password">
          <PasswordInput id="password" autoComplete="current-password" defaultValue="Passw0rd!demo" />
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-brand-dark underline-offset-4 hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" size="lg" className="rounded-full">Log in</Button>
      </form>

      <div className="mt-10 border-t border-line pt-6">
        <p className="text-sm text-ink-2">Or open the demo as someone else. Each role sees different pages.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <Button key={q.persona} variant="secondary" size="sm" className="h-9 rounded-full px-4" onClick={() => go(q.persona)}>{q.label}</Button>
          ))}
        </div>
      </div>
    </>
  );
}
