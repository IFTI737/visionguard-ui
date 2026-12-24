"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthForm, type AuthField } from "./AuthForm";
import { Button } from "@/components/ui/Button";
import { isLive } from "@/lib/data-source";
import { PERSONAS, homeFor, useSession, type DemoPersona } from "@/lib/session";

const FIELDS: AuthField[] = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", demo: PERSONAS.owner.email },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password", demo: "Passw0rd!demo" },
];
const QUICK: { persona: DemoPersona; label: string }[] = [
  { persona: "owner", label: "Owner" }, { persona: "guard", label: "Guard" }, { persona: "viewer", label: "Viewer" }, { persona: "support", label: "Support" }, { persona: "admin", label: "Admin" },
];
/** Why the person is here again. */
const ENDED: Record<string, string> = {
  session: "Your login ended. Log in again to continue.",
  password: "Password changed. Log in with the new one.",
  verified: "Email confirmed. You can log in now.",
};

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const signIn = useSession((s) => s.signIn);
  const note = ENDED[params.get("ended") ?? ""];
  const target = (persona: DemoPersona) => (next && /^\/(?![/\\])/.test(next) ? next : homeFor(persona));

  return (
    <>
      {note && <p role="status" className="mb-5 rounded-ctl bg-brand-tint px-3 py-2.5 text-sm text-brand-dark">{note}</p>}
      <AuthForm action="login" submit="Log in" fields={FIELDS} next={target("owner")} demoSignIn="owner">
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-brand-dark underline-offset-4 hover:underline">Forgot password?</Link>
        </div>
      </AuthForm>
      {!isLive && (
        <div className="mt-10 border-t border-line pt-6">
          <p className="text-sm text-ink-2">Or open the demo as someone else. Each role sees different pages.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <Button key={q.persona} variant="secondary" size="sm" className="h-9 rounded-full px-4" onClick={() => { signIn(q.persona); router.push(target(q.persona)); }}>{q.label}</Button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
