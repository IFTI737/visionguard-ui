"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Check, Copy, LoaderCircle, X } from "lucide-react";
import type { ActionResult, ClickAction, FormAction } from "@/lib/action-result";
import { Button } from "./Button";
import { Checkbox, Field, Input, PasswordInput, Select, Textarea } from "./Field";
import { toast } from "./Toast";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Reveal = NonNullable<Extract<ActionResult, { ok: true }>["reveal"]>;

/**
 * Runs an action and does what its result says: message, next page, file, or something to copy.
 * Every button and form in the app goes through here, so they all behave the same.
 */
export function useAction(done?: string) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [reveal, setReveal] = useState<{ reveal: Reveal; href?: string } | null>(null);

  const run = (action: () => Promise<ActionResult>, onOk?: () => void) =>
    start(async () => {
      setError(null);
      let result: ActionResult;
      try {
        result = await action();
      } catch (e) {
        // Next.js uses errors to change pages; only a lost connection ends here.
        if (e && typeof e === "object" && "digest" in e) throw e;
        result = { ok: false, message: "No connection. Nothing was changed." };
      }
      if (!result.ok) return setError(result.message);
      onOk?.();
      if (result.reveal) return setReveal({ reveal: result.reveal, href: result.href });
      const message = result.message ?? done;
      if (message) toast(message);
      if (result.open?.startsWith("/")) window.location.assign(result.open);
      else if (result.open) window.open(result.open, "_blank", "noopener");
      if (result.href) router.push(result.href);
    });

  const dialog = reveal && (
    <RevealDialog {...reveal.reveal} onClose={() => { setReveal(null); if (reveal.href) router.push(reveal.href); }} />
  );
  return { pending, error, setError, run, dialog };
}

/** One click, one change. `confirm` asks first, for things that can't be undone. */
export function ActionButton({
  label, action, done, variant = "secondary", size = "md", confirm, className,
}: {
  label: React.ReactNode;
  action: ClickAction;
  done?: string;
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  confirm?: { title: string; body: string; button: string };
  className?: string;
}) {
  const [asking, setAsking] = useState(false);
  const { pending, error, setError, run, dialog } = useAction(done);
  useEffect(() => {
    if (error && !asking) { toast(error, "error"); setError(null); }
  }, [error, asking, setError]);

  return (
    <>
      <Button variant={variant} size={size} className={className} disabled={pending} aria-busy={pending} onClick={() => (confirm ? setAsking(true) : run(action))}>
        {pending && !asking && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        {label}
      </Button>
      {confirm && asking && (
        <Dialog title={confirm.title} description={confirm.body} onClose={() => { setAsking(false); setError(null); }}
          footer={<>
            <Button variant="ghost" onClick={() => setAsking(false)}>Keep it</Button>
            <Button variant="danger" disabled={pending} onClick={() => run(action, () => setAsking(false))}>
              {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}{confirm.button}
            </Button>
          </>}>
          {error && <FormError>{error}</FormError>}
        </Dialog>
      )}
      {dialog}
    </>
  );
}

export interface DialogField {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "select" | "textarea" | "password" | "checklist";
  options?: { value: string; label: string }[];
  defaultValue?: string;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  minLength?: number;
}

/** Opens a small form. It stays open, with what was typed, until the change is really saved. */
export function DialogButton({
  label, title, description, fields, submit, action, done, variant = "primary", size = "md", danger = false,
}: {
  label: React.ReactNode;
  title: string;
  description?: string;
  fields: DialogField[];
  submit: string;
  action: FormAction;
  done?: string;
  variant?: Variant;
  size?: "sm" | "md";
  danger?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const formId = useId();
  const { pending, error, setError, run, dialog } = useAction(done);
  const close = () => { setOpen(false); setError(null); };

  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)}>{label}</Button>
      {open && (
        <Dialog title={title} description={description} onClose={close}
          footer={<>
            <Button variant="ghost" onClick={close}>Cancel</Button>
            <Button type="submit" form={formId} variant={danger ? "danger" : "primary"} disabled={pending}>
              {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}{submit}
            </Button>
          </>}>
          <form id={formId} className="flex flex-col gap-4"
            onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => action(form), close); }}>
            {error && <FormError>{error}</FormError>}
            {fields.map((f) => <DialogInput key={f.name} field={f} id={`${formId}-${f.name}`} />)}
          </form>
        </Dialog>
      )}
      {dialog}
    </>
  );
}

function DialogInput({ field: f, id }: { field: DialogField; id: string }) {
  if (f.type === "checklist")
    return (
      <fieldset>
        <legend className="text-sm font-medium text-ink">{f.label}</legend>
        <div className="mt-1 max-h-52 overflow-y-auto">{f.options?.map((o) => <Checkbox key={o.value} name={f.name} value={o.value} label={o.label} />)}</div>
      </fieldset>
    );
  const shared = { id, name: f.name, defaultValue: f.defaultValue, required: f.required };
  return (
    <Field label={f.label} htmlFor={id} hint={f.hint}>
      {f.type === "select" ? <Select {...shared}>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>
        : f.type === "textarea" ? <Textarea {...shared} placeholder={f.placeholder} />
        : f.type === "password" ? <PasswordInput {...shared} minLength={f.minLength} autoComplete={f.minLength ? "new-password" : "current-password"} />
        : <Input {...shared} type={f.type ?? "text"} min={f.type === "number" ? 0 : undefined} minLength={f.minLength} placeholder={f.placeholder} />}
    </Field>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="rounded-ctl bg-danger-tint px-3 py-2.5 text-sm text-danger">{children}</p>;
}

export function Dialog({ title, description, children, footer, onClose, wide = false }: {
  title: string; description?: string; children?: React.ReactNode; footer?: React.ReactNode; onClose: () => void; wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
      className={`dialog m-auto rounded-sheet border border-line bg-paper p-0 text-left text-ink backdrop:bg-night/60 ${wide ? "w-[min(60rem,calc(100vw-2rem))]" : "w-[min(30rem,calc(100vw-2rem))]"}`}>
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div>
            <h2 id={titleId} className="type-heading text-lg whitespace-normal">{title}</h2>
            {description && <p className="mt-1.5 text-sm whitespace-normal text-muted">{description}</p>}
          </div>
          <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-ctl text-muted hover:bg-pale hover:text-ink">
            <X className="size-4" />
          </button>
        </div>
        {children && <div className="overflow-y-auto px-6 pt-5">{children}</div>}
        <div className="flex justify-end gap-2 px-6 pt-5 pb-5">{footer}</div>
      </div>
    </dialog>
  );
}

/** For codes, keys and links that are shown once. */
function RevealDialog({ title, value, note, onClose }: Reveal & { onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const full = value.startsWith("/") && !value.startsWith("/start") ? `${window.location.origin}${value}` : value;
  return (
    <Dialog title={title} description={note} onClose={onClose} footer={<Button onClick={onClose}>Done</Button>}>
      <div className="flex items-center gap-2 rounded-panel bg-pale p-2 pl-4">
        <output className={`min-w-0 flex-1 font-mono break-all text-ink ${full.length <= 8 ? "text-2xl tracking-[0.2em]" : "text-sm"}`}>{full}</output>
        <Button size="sm" variant="secondary" onClick={() => navigator.clipboard.writeText(full).then(() => setCopied(true), () => toast("Your browser blocked copying. Select the text instead.", "error"))}>
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}{copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </Dialog>
  );
}
