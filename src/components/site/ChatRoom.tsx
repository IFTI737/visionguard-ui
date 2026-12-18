"use client";

import { useEffect, useRef, useState } from "react";
import { SendHorizonal } from "lucide-react";
import { usePersona } from "@/lib/session";
import type { Message } from "@/lib/api/types";

type M = Message & { when: string };

export function ChatRoom({ title, initial }: { title: string; initial: M[] }) {
  const [msgs, setMsgs] = useState(initial);
  const [text, setText] = useState("");
  const me = usePersona();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length]);

  return (
    <div className="-mx-4 -my-6 flex h-[calc(100dvh-3.5rem-3.5rem)] flex-col bg-paper sm:-mx-6 md:h-[calc(100dvh-3.5rem)] lg:-mx-8 lg:-my-8">
      <div className="border-b border-line px-4 py-3 sm:px-6">
        <h1 className="font-semibold text-ink">{title}</h1>
        <p className="text-2xs text-muted">Everyone on this site. VisionGuard posts incidents here too.</p>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <ul className="mx-auto flex max-w-3xl flex-col gap-3">
          {msgs.map((m) =>
            m.system ? (
              <li key={m.id} className="self-center rounded-ctl bg-pale px-3 py-1.5 text-center text-2xs text-ink-2">{m.body}</li>
            ) : (
              <li key={m.id} className={`flex max-w-[85%] flex-col ${m.mine ? "items-end self-end" : "items-start"}`}>
                <span className="mb-1 text-2xs text-muted">{m.mine ? "You" : `${m.author} · ${m.authorRole}`}{m.when && ` · ${m.when}`}</span>
                <span className={`rounded-panel px-3.5 py-2 text-sm ${m.mine ? "bg-action text-on-action" : "bg-pale text-ink"}`}>{m.body}</span>
              </li>
            ),
          )}
        </ul>
        <div ref={end} />
      </div>
      <form className="border-t border-line p-3 sm:px-6" onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setMsgs([...msgs, { id: String(msgs.length + 1), author: me.name, authorRole: "", body: text.trim(), at: "", mine: true, when: "Just now" }]);
        setText("");
      }}>
        <div className="mx-auto flex max-w-3xl gap-2">
          <label htmlFor="msg" className="sr-only">Message</label>
          <input id="msg" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write to the team"
            className="h-11 flex-1 rounded-ctl border border-line-strong px-3 text-[0.9375rem] placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none" />
          <button type="submit" aria-label="Send" className="grid size-11 place-items-center rounded-ctl bg-action text-on-action hover:bg-brand-dark">
            <SendHorizonal className="size-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
