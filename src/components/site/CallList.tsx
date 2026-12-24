"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, LoaderCircle, Plus, X } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { saveCallList } from "@/resources/site/service/site.actions";

interface Person { id: string; name: string; phone: string | null; role: string }
const MAX = 10;

export function CallList({ siteId, onList, others }: { siteId: string; onList: Person[]; others: Person[] }) {
  const [list, setList] = useState(onList);
  const { pending, error, run } = useAction("Call order saved.");
  const rest = [...onList, ...others].filter((p) => !list.some((l) => l.id === p.id));
  const changed = list.map((p) => p.id).join() !== onList.map((p) => p.id).join();
  const move = (i: number, d: -1 | 1) => { const next = [...list]; [next[i], next[i + d]] = [next[i + d], next[i]]; setList(next); };
  const icon = "grid size-10 place-items-center rounded-ctl text-ink-2 hover:bg-pale disabled:opacity-30";
  const who = (p: Person) => (
    <span className="min-w-0 flex-1"><span className="block font-medium text-ink">{p.name}</span><span className="block text-2xs text-muted">{p.phone ?? "No phone number, so this person can’t be called"}</span></span>
  );

  return (
    <div className="grid max-w-5xl gap-6 lg:grid-cols-2 lg:items-start">
      <Panel title="Called in this order" flush>
        {list.length === 0 && <p className="px-5 py-5 text-sm text-muted">Nobody yet. Without a call list, a serious alert that nobody sees stops at Telegram.</p>}
        <ol className="divide-y divide-line">
          {list.map((p, i) => (
            <li key={p.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
              <span className="w-5 font-wide text-lg font-semibold text-muted tabular-nums">{i + 1}</span>
              {who(p)}
              <span className="flex">
                <button type="button" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(i, -1)} className={icon}><ArrowUp className="size-4" /></button>
                <button type="button" aria-label={`Move ${p.name} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)} className={icon}><ArrowDown className="size-4" /></button>
                <button type="button" aria-label={`Take ${p.name} off the list`} onClick={() => setList(list.filter((l) => l.id !== p.id))} className={icon}><X className="size-4" /></button>
              </span>
            </li>
          ))}
        </ol>
        {(changed || error) && (
          <div className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:px-5">
            {error && <FormError>{error}</FormError>}
            <span className="flex gap-2">
              <Button disabled={pending} onClick={() => run(() => saveCallList(siteId, list.map((p) => p.id)))}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Save order</Button>
              <Button variant="ghost" onClick={() => setList(onList)}>Undo changes</Button>
            </span>
          </div>
        )}
      </Panel>
      {rest.length > 0 && (
        <Panel title="Not on the list" flush>
          <ul className="divide-y divide-line">
            {rest.map((p) => (
              <li key={p.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">{who(p)}<Button size="sm" variant="ghost" disabled={list.length >= MAX || !p.phone} onClick={() => setList([...list, p])}><Plus className="size-4" aria-hidden />Add</Button></li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
