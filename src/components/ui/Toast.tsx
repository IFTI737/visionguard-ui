"use client";

import { create } from "zustand";
import { Check, X } from "lucide-react";

interface Toast { id: number; text: string }
const useToasts = create<{ toasts: Toast[]; push: (text: string) => void; drop: (id: number) => void }>((set) => ({
  toasts: [],
  push: (text) => {
    const id = Math.random();
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3500);
  },
  drop: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (text: string) => useToasts.getState().push(text);

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const drop = useToasts((s) => s.drop);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6 md:items-end md:px-6">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-panel bg-ink px-4 py-3 text-sm text-white shadow-lg shadow-night/20 [animation:toast-in_160ms_ease-out]">
          <Check className="size-4 shrink-0 text-signal" aria-hidden />
          <span className="flex-1">{t.text}</span>
          <button type="button" aria-label="Dismiss" onClick={() => drop(t.id)} className="text-white/60 hover:text-white">
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
