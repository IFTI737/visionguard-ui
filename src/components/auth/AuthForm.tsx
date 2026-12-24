"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { FormError } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Field, Input, PasswordInput } from "@/components/ui/Field";
import { isLive } from "@/lib/data-source";
import { useSession, type DemoPersona } from "@/lib/session";
import { AuthFormError, submitAuth, type AuthAction } from "@/resources/auth/service/auth.service";

export interface AuthField {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "code";
  /** Typed in already, in the demo only. */
  demo?: string;
  autoComplete?: string;
  hint?: string;
}

// The email address (and, in development, the code) travels from one step to the next inside this tab.
const carry = {
  set(key: "email" | "code", value: string) { try { sessionStorage.setItem(`vg-auth-${key}`, value); } catch { /* private mode: the person types it again */ } },
  get(key: "email" | "code") { try { return sessionStorage.getItem(`vg-auth-${key}`) ?? ""; } catch { return ""; } },
};

/** Every form on the sign-in screens: checks, waiting, errors under the right field, and the next step. */
export function AuthForm({
  action, fields, submit, next, demoSignIn, children,
}: {
  action: AuthAction;
  fields: AuthField[];
  submit: string;
  /** Where to go when the backend says "done" (not when it logs the person in). */
  next: string;
  demoSignIn?: DemoPersona;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const back = useSearchParams().get("next");
  const signIn = useSession((s) => s.signIn);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wrong, setWrong] = useState<Record<string, string>>({});
  const [email, setEmail] = useState("");
  const [devCode, setDevCode] = useState("");

  useEffect(() => {
    if (!isLive) return;
    const needsCode = fields.some((f) => f.type === "code");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage exists only in the browser
    setEmail(carry.get("email"));
    if (needsCode) setDevCode(carry.get("code"));
  }, [fields]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(event.currentTarget)].map(([k, v]) => [k, String(v)]));
    if (!isLive) {
      if (demoSignIn) signIn(demoSignIn);
      return router.push(next);
    }
    setPending(true);
    setError(null);
    setWrong({});
    try {
      const reply = await submitAuth(action, values);
      if (values.email) carry.set("email", values.email);
      carry.set("code", reply.devCode ?? "");
      if (reply.next === "signed-in") return window.location.assign(back && /^\/(?![/\\])/.test(back) ? back : (reply.home ?? "/sites"));
      const query = back ? `?next=${encodeURIComponent(back)}` : "";
      router.push(reply.next === "two-factor" ? `/login/2fa${query}` : next);
    } catch (e) {
      const problem = e instanceof AuthFormError ? e : new AuthFormError("That didn't work. Try again.");
      setWrong(problem.fields);
      if (!Object.keys(problem.fields).length) setError(problem.message);
      setPending(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate={isLive}>
      {error && <FormError>{error}</FormError>}
      {fields.map((f) => {
        const shared = {
          id: f.name, name: f.name, autoComplete: f.autoComplete, "aria-invalid": Boolean(wrong[f.name]), "aria-describedby": wrong[f.name] ? `${f.name}-error` : undefined,
          defaultValue: isLive ? (f.type === "email" ? email : undefined) : f.demo,
        };
        return (
          <Field key={`${f.name}-${f.type === "email" ? email : ""}`} label={f.label} htmlFor={f.name} hint={wrong[f.name] ? undefined : f.hint}>
            {f.type === "password" ? <PasswordInput {...shared} />
              : f.type === "code" ? <Input {...shared} inputMode="numeric" maxLength={7} className="font-mono tracking-[0.3em]" />
              : <Input {...shared} type={f.type ?? "text"} />}
            {wrong[f.name] && <p id={`${f.name}-error`} role="alert" className="text-sm text-danger">{wrong[f.name]}</p>}
          </Field>
        );
      })}
      {devCode && <p className="rounded-ctl bg-warn-tint px-3 py-2.5 text-sm text-ink">Development mode, no email was sent. Your code is <strong className="font-mono">{devCode}</strong>.</p>}
      {children}
      <Button type="submit" size="lg" className="mt-1 rounded-full" disabled={pending} aria-busy={pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}{submit}
      </Button>
    </form>
  );
}

export function ResendCode() {
  const [state, setState] = useState<"idle" | "sent" | "failed">("idle");
  const [devCode, setDevCode] = useState("");
  async function resend() {
    if (!isLive) return setState("sent");
    try {
      const reply = await submitAuth("resend-code", { email: carry.get("email") });
      setDevCode(reply.devCode ?? "");
      setState("sent");
    } catch {
      setState("failed");
    }
  }
  return (
    <p className="mt-5 text-sm text-muted" aria-live="polite">
      {state === "sent" ? <>A new code is on its way.{devCode && <> Development mode: it is <strong className="font-mono text-ink">{devCode}</strong>.</>}</>
        : <>{state === "failed" ? "We couldn’t send it. " : "Didn’t get it? "}<button type="button" onClick={resend} className="font-medium text-brand-dark underline-offset-4 hover:underline">Send a new code</button></>}
    </p>
  );
}
