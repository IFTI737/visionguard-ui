"use client";

import { useState } from "react";
import { BellRing, Check, CircleSlash, Eye, LoaderCircle, MessageSquareText, RotateCcw, ScanEye } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Can } from "@/components/ui/Can";
import { Textarea } from "@/components/ui/Field";
import { isLive } from "@/lib/data-source";
import { useViewer } from "@/lib/session";
import { addIncidentNote } from "@/resources/incident/service/incident.actions";

interface Entry { id: string; type: string; text: string; actor: string | null; when: string }
const ICON: Record<string, typeof Check> = { created: ScanEye, recurred: ScanEye, alert_sent: BellRing, acknowledged: Eye, note: MessageSquareText, resolved: Check, false_alarm: CircleSlash, reopened: RotateCcw };

/** Everything that happened, oldest first, and a place to add what you saw. */
export function IncidentLog({ siteId, incidentId, entries }: { siteId: string; incidentId: string; entries: Entry[] }) {
  const me = useViewer();
  const [added, setAdded] = useState<Entry[]>([]); // the demo has nowhere to save a note, so it stays on this page
  const [text, setText] = useState("");
  const { pending, error, run } = useAction();
  const all = [...entries, ...added];

  return (
    <div>
      <ol className="flex flex-col">
        {all.map((e, i) => {
          const Icon = ICON[e.type] ?? ScanEye;
          return (
            <li key={e.id} className="relative flex gap-4 pb-5">
              {i < all.length - 1 && <span aria-hidden className="absolute top-8 bottom-0 left-[15px] w-px bg-line" />}
              <span className={`grid size-8 shrink-0 place-items-center rounded-full ${e.actor ? "bg-brand-tint text-brand-dark" : "bg-pale text-muted"}`}><Icon className="size-4" aria-hidden /></span>
              <span className="min-w-0 pt-1">
                <span className="block text-[0.9375rem] text-ink">{e.text}</span>
                <span className="block text-2xs text-muted">{e.actor ? `${e.actor}, ` : ""}{e.when}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <Can perm="incidents.manage">
        <form className="flex flex-col gap-2 border-t border-line pt-4" onSubmit={(event) => {
          event.preventDefault();
          const note = text.trim();
          if (!note) return;
          run(() => addIncidentNote(siteId, incidentId, note), () => {
            setText("");
            if (!isLive) setAdded([...added, { id: `new-${added.length}`, type: "note", text: note, actor: me.name, when: "just now" }]);
          });
        }}>
          {error && <FormError>{error}</FormError>}
          <label htmlFor="note" className="sr-only">Add a note</label>
          <Textarea id="note" rows={2} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="What did you see or do? The next person reads this." />
          <div className="flex justify-end">
            <Button type="submit" size="sm" variant="secondary" disabled={pending || !text.trim()}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Add note</Button>
          </div>
        </form>
      </Can>
    </div>
  );
}
