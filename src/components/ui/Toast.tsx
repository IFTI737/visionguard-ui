"use client";

import { create } from "zustand";
import { Check, CircleAlert, X } from "lucide-react";

type Tone = "ok" | "error";
interface Toast { id: number; text: string; tone: Tone }
let nextId = 1;
const useToasts = create<{ toasts: Toast[]; push: (text: string, tone: Tone) => void; drop: (id: number) => void }>((set) => ({
  toasts: [],
  push: (text, tone) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone }] }));
    // errors stay longer: people need time to read what went wrong
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), tone === "error" ? 8000 : 3500);
  },
  drop: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (text: string, tone: Tone = "ok") => useToasts.getState().push(text, tone);

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const drop = useToasts((s) => s.drop);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6 md:items-end md:px-6">
      {toasts.map((t) => (
        <div key={t.id} role={t.tone === "error" ? "alert" : undefined}
          className={`pointer-events-auto flex max-w-sm items-start gap-3 rounded-panel px-4 py-3 text-sm shadow-lg shadow-night/20 [animation:toast-in_160ms_ease-out] ${t.tone === "error" ? "bg-danger-tint text-danger ring-1 ring-danger/30" : "bg-ink text-paper"}`}>
          {t.tone === "error" ? <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> : <Check className="mt-0.5 size-4 shrink-0" aria-hidden />}
          <span className="flex-1">{t.text}</span>
          <button type="button" aria-label="Dismiss" onClick={() => drop(t.id)} className="opacity-60 hover:opacity-100"><X className="size-4" /></button>
        </div>
      ))}
    </div>
  );
}
