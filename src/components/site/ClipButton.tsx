"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { Dialog } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import type { Clip } from "@/lib/api/types";

/** Plays the pieces of a clip one after another. Each piece says where the incident starts and stops inside it. */
export function ClipButton({ clip, label = "Play the clip", title }: { clip: Clip; label?: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [part, setPart] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const segment = clip.segments[part];
  const more = part < clip.segments.length - 1;

  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => { setPart(0); setOpen(true); }}><Play className="size-4" aria-hidden />{label}</Button>
      {open && (
        <Dialog wide title={title} onClose={() => setOpen(false)} footer={<Button variant="secondary" onClick={() => setOpen(false)}>Close</Button>}
          description={clip.complete ? undefined : "The last seconds are still being uploaded."}>
          <video ref={video} key={segment.url} src={segment.url} controls autoPlay playsInline className="aspect-video w-full bg-[#05080c]"
            onLoadedMetadata={(e) => { e.currentTarget.currentTime = segment.playFromMs / 1000; }}
            onTimeUpdate={(e) => { if (e.currentTarget.currentTime * 1000 >= segment.playToMs) { if (more) setPart(part + 1); else e.currentTarget.pause(); } }}
            onEnded={() => { if (more) setPart(part + 1); }} />
        </Dialog>
      )}
    </>
  );
}
