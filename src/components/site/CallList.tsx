"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";

interface P { id: string; name: string; phone: string; role: string }

export function CallList({ people: initial }: { people: P[] }) {
  const [people, setPeople] = useState(initial);
  const move = (i: number, d: -1 | 1) => {
    const next = [...people];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setPeople(next);
  };
  return (
    <div className="max-w-2xl">
      <ol className="divide-y divide-line rounded-panel border border-line bg-paper">
        {people.map((p, i) => (
          <li key={p.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
            <span className="w-6 font-wide text-lg font-semibold text-muted tabular-nums">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-ink">{p.name}</span>
              <span className="block text-2xs text-muted">{p.phone} · {p.role === "contact" ? "Phone only" : p.role}</span>
            </span>
            <span className="flex gap-1">
              <button type="button" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(i, -1)} className="grid size-10 place-items-center rounded-ctl hover:bg-pale disabled:opacity-30"><ArrowUp className="size-4" /></button>
              <button type="button" aria-label={`Move ${p.name} down`} disabled={i === people.length - 1} onClick={() => move(i, 1)} className="grid size-10 place-items-center rounded-ctl hover:bg-pale disabled:opacity-30"><ArrowDown className="size-4" /></button>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4"><Button onClick={() => toast("Call order saved.")}>Save order</Button></div>
    </div>
  );
}
