"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { usePersona } from "@/lib/session";

interface Msg { author: string; staff: boolean; body: string; when: string }

export function TicketThread({ initial, staffView = false }: { initial: Msg[]; staffView?: boolean }) {
  const [msgs, setMsgs] = useState(initial);
  const [text, setText] = useState("");
  const me = usePersona();
  return (
    <div>
      <ol className="flex flex-col gap-4">
        {msgs.map((m, i) => (
          <li key={i} className={`rounded-panel border p-4 ${m.staff ? "border-brand/25 bg-brand-tint/40" : "border-line bg-paper"}`}>
            <p className="text-2xs text-muted">{m.author}{m.staff && " · VisionGuard support"} · {m.when}</p>
            <p className="mt-1.5 text-[0.9375rem] text-ink">{m.body}</p>
          </li>
        ))}
      </ol>
      <form className="mt-5 flex flex-col gap-2" onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setMsgs([...msgs, { author: me.name, staff: staffView, body: text.trim(), when: "Just now" }]);
        setText("");
      }}>
        <label htmlFor="reply" className="text-sm font-medium text-ink">Reply</label>
        <Textarea id="reply" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
        <div><Button type="submit">Send reply</Button></div>
      </form>
    </div>
  );
}
