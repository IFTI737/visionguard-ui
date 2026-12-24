"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { isLive } from "@/lib/data-source";
import { useViewer } from "@/lib/session";
import { replyAsStaff, replyToTicket } from "@/resources/support/service/support.actions";

interface Msg { author: string; staff: boolean; body: string; when: string }

export function TicketThread({ ticketId, initial, staffView = false, closed = false }: { ticketId: string; initial: Msg[]; staffView?: boolean; closed?: boolean }) {
  const [added, setAdded] = useState<Msg[]>([]); // the demo has nowhere to save a reply, so it stays on this page
  const [text, setText] = useState("");
  const me = useViewer();
  const { pending, error, run } = useAction("Reply sent.");
  return (
    <div>
      <ol className="flex flex-col gap-4">
        {[...initial, ...added].map((m, i) => (
          <li key={i} className={`rounded-panel px-5 py-4 ${m.staff ? "bg-brand-tint" : "border border-line bg-paper"}`}>
            <p className="text-2xs text-muted">{m.author}, {m.when.toLowerCase()}</p>
            <p className="mt-1.5 text-[0.9375rem] whitespace-pre-wrap text-ink">{m.body}</p>
          </li>
        ))}
      </ol>
      {closed ? <p className="mt-6 text-sm text-muted">This ticket is closed. Open a new one if it comes back.</p> : (
        <form className="mt-6 flex flex-col gap-2" onSubmit={(e) => {
          e.preventDefault();
          const body = text.trim();
          if (!body) return;
          run(() => (staffView ? replyAsStaff(ticketId, body) : replyToTicket(ticketId, body)), () => {
            setText("");
            if (!isLive) setAdded([...added, { author: me.name, staff: staffView, body, when: "Just now" }]);
          });
        }}>
          {error && <FormError>{error}</FormError>}
          <label htmlFor="reply" className="text-sm font-medium text-ink">Reply</label>
          <Textarea id="reply" rows={4} maxLength={8000} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="mt-1"><Button type="submit" disabled={pending || !text.trim()}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Send reply</Button></div>
        </form>
      )}
    </div>
  );
}
