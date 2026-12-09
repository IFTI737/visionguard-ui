"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { usePersona } from "@/lib/session";

export function NoteBox({ notes: initial }: { notes: { author: string; text: string; at: string }[] }) {
  const [notes, setNotes] = useState(initial.map((n) => ({ ...n, when: "" })));
  const [text, setText] = useState("");
  const me = usePersona();
  return (
    <div>
      {notes.length === 0 ? (
        <p className="text-sm text-muted">No notes yet. Write what you checked so the next person knows.</p>
      ) : (
        <ul className="mb-4 flex flex-col gap-3">
          {notes.map((n, i) => (
            <li key={i} className="border-l-2 border-line pl-3">
              <p className="text-sm text-ink">{n.text}</p>
              <p className="mt-0.5 text-2xs text-muted">{n.author}{n.when && ` · ${n.when}`}</p>
            </li>
          ))}
        </ul>
      )}
      <form className="mt-3 flex flex-col gap-2" onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setNotes([...notes, { author: me.name, text: text.trim(), at: "", when: "Just now" }]);
        setText("");
      }}>
        <label htmlFor="note" className="sr-only">Add a note</label>
        <Textarea id="note" value={text} onChange={(e) => setText(e.target.value)} placeholder="What did you see or do?" />
        <div className="flex justify-end"><Button type="submit" size="sm" variant="secondary">Add note</Button></div>
      </form>
    </div>
  );
}
