"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
import { Field, Input, Select, Textarea } from "./Field";
import { toast } from "./Toast";

type Variant = "primary" | "secondary" | "ghost" | "danger";

/** A button that pretends to call the API and confirms with a toast. */
export function DemoAction({
  label, done, variant = "secondary", size = "md", href, confirm,
}: {
  label: string;
  done: string;
  variant?: Variant;
  size?: "sm" | "md";
  href?: string;
  confirm?: string;
}) {
  const router = useRouter();
  return (
    <Button variant={variant} size={size}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        toast(done);
        if (href) router.push(href);
      }}>
      {label}
    </Button>
  );
}

export interface DialogField {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "time" | "select" | "textarea" | "password";
  options?: string[];
  defaultValue?: string;
  hint?: string;
}

/** Opens a small form in a dialog. Submitting closes it and shows a toast (dummy). */
export function DialogButton({
  label, title, description, fields, submit, done, variant = "primary", size = "md", danger = false, href,
}: {
  label: string;
  title: string;
  description?: string;
  fields: DialogField[];
  submit: string;
  done: string;
  variant?: Variant;
  size?: "sm" | "md";
  danger?: boolean;
  href?: string;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)}>{label}</Button>
      <dialog ref={ref} aria-labelledby={titleId} onClose={() => setOpen(false)}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-sheet border border-line bg-paper p-0 text-ink backdrop:bg-night/50">
        {open && (
          <form
            onSubmit={(e) => { e.preventDefault(); setOpen(false); toast(done); if (href) router.push(href); }}
            className="flex max-h-[85dvh] flex-col"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
                {description && <p className="mt-1 text-sm text-muted">{description}</p>}
              </div>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-ctl hover:bg-pale">
                <X className="size-4" />
              </button>
            </div>
            <div className="flex flex-col gap-4 overflow-y-auto px-5 py-5">
              {fields.map((f) => (
                <Field key={f.name} label={f.label} htmlFor={`${titleId}-${f.name}`} hint={f.hint}>
                  {f.type === "select" ? (
                    <Select id={`${titleId}-${f.name}`} defaultValue={f.defaultValue}>
                      {f.options?.map((o) => <option key={o}>{o}</option>)}
                    </Select>
                  ) : f.type === "textarea" ? (
                    <Textarea id={`${titleId}-${f.name}`} defaultValue={f.defaultValue} />
                  ) : (
                    <Input id={`${titleId}-${f.name}`} type={f.type ?? "text"} defaultValue={f.defaultValue} />
                  )}
                </Field>
              ))}
            </div>
            <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" variant={danger ? "danger" : "primary"}>{submit}</Button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
