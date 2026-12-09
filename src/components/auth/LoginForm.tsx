"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Field, Input } from "@/components/ui/Field";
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
          <Input id="password" type="password" autoComplete="current-password" defaultValue="Passw0rd!demo" />
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-brand hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" size="lg">Log in</Button>
      </form>

      <div className="mt-8 border-t border-line pt-5">
        <p className="text-sm text-muted">Or log in to the demo as</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <Button key={q.persona} variant="secondary" size="sm" onClick={() => go(q.persona)}>{q.label}</Button>
          ))}
        </div>
      </div>
    </>
  );
}
