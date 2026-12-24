"use client";

import { useEffect, useRef, useState } from "react";
import { SendHorizonal } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import type { Message } from "@/lib/api/types";
import { isLive } from "@/lib/data-source";
import { useViewer } from "@/lib/session";
import { markRead, sendMessage } from "@/resources/conversation/service/conversation.actions";

type Line = Message & { when: string };

export function ChatRoom({ siteId, conversationId, title, unread, messages }: { siteId: string; conversationId: string; title: string; unread: number; messages: Line[] }) {
  const me = useViewer();
  // Lines that are on their way. With the backend they go away when the saved message arrives.
  const [sending, setSending] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const { error, setError, run } = useAction();
  const end = useRef<HTMLDivElement>(null);
  const lines = [...messages, ...sending];
  const last = messages.at(-1)?.id;

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [lines.length]);
  useEffect(() => { if (isLive && unread > 0 && last) void markRead(siteId, conversationId, Number(last)); }, [siteId, conversationId, unread, last]);

  function send(event: React.FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    const id = crypto.randomUUID();
    setSending((s) => [...s, { id, author: me.name, authorRole: "", body, at: "", mine: true, when: isLive ? "Sending" : "Just now" }]);
    setText("");
    run(async () => {
      const result = await sendMessage(siteId, conversationId, body, id);
      if (isLive) setSending((s) => s.filter((l) => l.id !== id));
      if (!result.ok) setText(body); // nothing typed is ever lost
      return result;
    });
  }

  return (
    <div className="flex h-[calc(100dvh-9.5rem)] flex-col overflow-hidden rounded-panel border border-line bg-paper md:h-[calc(100dvh-7.5rem)]">
      <div className="border-b border-line px-4 py-3 sm:px-6"><h1 className="font-semibold text-ink">{title}</h1><p className="text-2xs text-muted">Everyone on this site reads this.</p></div>
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        {lines.length === 0 && <p className="mx-auto max-w-sm py-16 text-center text-sm text-muted">No messages yet. Say who is on duty tonight, or what to look out for.</p>}
        <ul className="mx-auto flex max-w-3xl flex-col gap-4">
          {lines.map((m, i) => m.system ? (
            <li key={m.id} className="self-center text-center text-2xs text-muted">{m.body}</li>
          ) : (
            <li key={m.id} className={`flex max-w-[85%] flex-col ${m.mine ? "items-end self-end" : "items-start"}`}>
              {lines[i - 1]?.author !== m.author && <span className="mb-1 text-2xs text-muted">{m.mine ? "You" : `${m.author}${m.authorRole ? `, ${m.authorRole.toLowerCase()}` : ""}`}</span>}
              <span title={m.when} className={`rounded-sheet px-4 py-2 text-[0.9375rem] whitespace-pre-wrap ${m.mine ? "rounded-br-[4px] bg-action text-on-action" : "rounded-bl-[4px] bg-pale text-ink"}`}>{m.body}</span>
              {(i === lines.length - 1 || lines[i + 1].author !== m.author) && <span className="mt-1 text-2xs text-muted">{m.when}</span>}
            </li>
          ))}
        </ul>
        <div ref={end} />
      </div>
      <form className="border-t border-line p-3 sm:px-6" onSubmit={send}>
        {error && <div className="mx-auto mb-2 max-w-3xl"><FormError>{error}</FormError></div>}
        <div className="mx-auto flex max-w-3xl gap-2">
          <label htmlFor="msg" className="sr-only">Message</label>
          <input id="msg" value={text} maxLength={4000} autoComplete="off" onChange={(e) => { setText(e.target.value); setError(null); }} placeholder="Write to the team"
            className="h-11 min-w-0 flex-1 rounded-ctl border border-line-strong bg-paper px-3 text-[0.9375rem] placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none" />
          <button type="submit" aria-label="Send" disabled={!text.trim()} className="grid size-11 place-items-center rounded-ctl bg-action text-on-action hover:bg-action-hover disabled:opacity-40"><SendHorizonal className="size-5" /></button>
        </div>
      </form>
    </div>
  );
}
