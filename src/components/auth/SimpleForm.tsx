"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, Input, PasswordInput } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useSession, type DemoPersona } from "@/lib/session";

export interface SimpleField {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
  autoComplete?: string;
  hint?: string;
  inputMode?: "numeric" | "email" | "text";
}

/** A dummy form: on submit it optionally signs in, then goes to the next page or shows a done message. */
export function SimpleForm({
  fields, submit, next, signInAs, done,
}: {
  fields: SimpleField[];
  submit: string;
  next?: string;
  signInAs?: DemoPersona;
  done?: React.ReactNode;
}) {
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const [sent, setSent] = useState(false);

  if (sent && done) return <div role="status" className="rounded-sheet border border-line bg-pale p-5 text-[0.9375rem] text-ink-2">{done}</div>;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (signInAs) signIn(signInAs);
        if (next) router.push(next);
        else setSent(true);
      }}
    >
      {fields.map((f) => (
        <Field key={f.name} label={f.label} htmlFor={f.name} hint={f.hint}>
          {f.type === "password" ? (
            <PasswordInput id={f.name} name={f.name} defaultValue={f.defaultValue} autoComplete={f.autoComplete} />
          ) : (
            <Input id={f.name} name={f.name} type={f.type ?? "text"} defaultValue={f.defaultValue}
              autoComplete={f.autoComplete} inputMode={f.inputMode} />
          )}
        </Field>
      ))}
      <Button type="submit" size="lg" className="mt-2 rounded-full">{submit}</Button>
    </form>
  );
}
