"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { LoaderCircle, Undo2 } from "lucide-react";
import { ActionButton, FormError, useAction } from "@/components/ui/Actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Can } from "@/components/ui/Can";
import { Field, Input, Select } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import type { Point, Zone } from "@/lib/api/types";
import { createZone, deleteZone, muteZone, updateZone } from "@/resources/camera/service/camera.actions";

const KINDS = [
  { value: "restricted", label: "Nobody should be here" }, { value: "entrance", label: "Entrance or gate" }, { value: "general", label: "Normal area" }, { value: "guard_post", label: "Guard post" },
  { value: "shed", label: "Animal shed" }, { value: "work", label: "Work area (helmet and vest)" }, { value: "shelf", label: "Shelf" }, { value: "stock", label: "Stock or material" },
];
const kindLabel = (kind: string) => KINDS.find((k) => k.value === kind)?.label ?? kind;
const MAX_POINTS = 32;

/** What is being drawn: a new zone, or an existing one being changed. */
interface Draft { id: string | null; name: string; kind: string; points: Point[] }

export function ZoneBoard({ siteId, cameraId, cameraName, image, zones, mutedNow }: {
  siteId: string; cameraId: string; cameraName: string; image: string | null; zones: Zone[]; mutedNow: string[];
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const { pending, error, setError, run } = useAction(draft?.id ? "Zone saved." : "Zone added. Its rules are on.");

  const place = (e: React.PointerEvent): Point => {
    const box = board.current!.getBoundingClientRect();
    const share = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000;
    return [share((e.clientX - box.left) / box.width), share((e.clientY - box.top) / box.height)];
  };
  const change = (next: Partial<Draft>) => { setError(null); setDraft((d) => d && { ...d, ...next }); };
  const move = (i: number, p: Point) => change({ points: draft!.points.map((old, n) => (n === i ? p : old)) });

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    if (draft.points.length < 3) return setError("Click at least 3 corners on the picture.");
    const { id, name, kind, points } = draft;
    const anchor = kind === "shelf" || kind === "stock" ? "overlap" : "foot"; // people stand, shelves don't
    run(() => (id ? updateZone(siteId, id, { name, kind, anchor, polygon: points }) : createZone(siteId, cameraId, { name, kind, anchor, polygon: points })), () => setDraft(null));
  }

  const path = (points: Point[]) => points.map(([x, y]) => `${x * 100},${y * 100}`).join(" ");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
      <div>
        <div ref={board} onPointerDown={(e) => { if (draft && draft.points.length < MAX_POINTS) change({ points: [...draft.points, place(e)] }); }}
          onPointerMove={(e) => { if (drag !== null) move(drag, place(e)); }} onPointerUp={() => setDrag(null)}
          className={`relative aspect-video touch-none overflow-hidden rounded-t-[4px] bg-[#05080c] select-none ${draft ? "cursor-crosshair" : ""}`}>
          {image && <Image src={image} alt={`Picture from ${cameraName}`} fill priority draggable={false} sizes="(min-width: 1024px) 60vw, 100vw" unoptimized={image.startsWith("http")} className={`object-cover ${draft ? "opacity-80" : ""}`} />}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
            {zones.filter((z) => z.id !== draft?.id).map((z) => (
              <polygon key={z.id} points={path(z.polygon)} vectorEffect="non-scaling-stroke" strokeWidth={focus === z.id ? 3 : 1.5} stroke="#c8f03c" opacity={draft ? 0.35 : 1}
                fill={focus === z.id ? "rgba(200,240,60,0.3)" : "rgba(200,240,60,0.12)"} />
            ))}
            {draft && <polygon points={path(draft.points)} fill="rgba(200,240,60,0.25)" stroke="#c8f03c" strokeWidth={2} strokeDasharray={draft.points.length < 3 ? "4 4" : undefined} vectorEffect="non-scaling-stroke" />}
          </svg>
          {draft?.points.map(([x, y], i) => (
            <button key={i} type="button" aria-label={`Corner ${i + 1}. Arrow keys move it, Delete removes it.`}
              onPointerDown={(e) => { e.stopPropagation(); (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); setDrag(i); }}
              onKeyDown={(e) => {
                const step = ({ ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] } as Record<string, Point>)[e.key];
                if (step) { e.preventDefault(); move(i, [Math.min(1, Math.max(0, x + step[0])), Math.min(1, Math.max(0, y + step[1]))]); }
                if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); change({ points: draft.points.filter((_, n) => n !== i) }); }
              }}
              className="absolute size-7 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none before:absolute before:inset-[7px] before:rounded-full before:border-2 before:border-[#0b1229] before:bg-[#c8f03c] focus-visible:outline-white"
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />
          ))}
        </div>
        <p className="rounded-b-panel border border-t-0 border-line bg-paper px-4 py-3 text-sm text-muted" aria-live="polite">
          {draft ? (draft.points.length < 3 ? `Click the corners of the area on the picture. ${3 - draft.points.length} more to go.` : "Drag a corner to move it. Click the picture to add another.") : "A person counts as inside when their feet are inside."}
        </p>
      </div>

      {draft ? (
        <Panel title={draft.id ? "Change the zone" : "New zone"}>
          <form className="flex flex-col gap-4" onSubmit={save}>
            {error && <FormError>{error}</FormError>}
            <Field label="Name" htmlFor="zn"><Input id="zn" value={draft.name} onChange={(e) => change({ name: e.target.value })} required maxLength={60} placeholder="Back door" /></Field>
            <Field label="What is this place?" htmlFor="zk" hint={draft.id ? undefined : "The rules that fit it are switched on for you."}>
              <Select id="zk" value={draft.kind} onChange={(e) => change({ kind: e.target.value })}>{KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</Select>
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={pending}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}{draft.id ? "Save zone" : "Add zone"}</Button>
              <Button variant="ghost" disabled={!draft.points.length} onClick={() => change({ points: draft.points.slice(0, -1) })}><Undo2 className="size-4" aria-hidden />Undo corner</Button>
              <Button variant="ghost" onClick={() => { setDraft(null); setError(null); }}>Cancel</Button>
            </div>
          </form>
        </Panel>
      ) : (
        <Panel title={zones.length ? `${zones.length} zone${zones.length === 1 ? "" : "s"}` : "No zones yet"} flush
          actions={<Button size="sm" onClick={() => setDraft({ id: null, name: "", kind: "restricted", points: [] })}>Draw a zone</Button>}>
          {zones.length === 0 && <p className="px-5 py-5 text-sm text-muted">Without a zone, this camera records but never alerts. Draw the first one around the part that matters.</p>}
          <ul className="divide-y divide-line">
            {zones.map((z) => (
              <li key={z.id} onPointerEnter={() => setFocus(z.id)} onPointerLeave={() => setFocus(null)} className="px-4 py-4 sm:px-5">
                <div className="flex items-center justify-between gap-3">
                  <span><span className="block text-sm font-medium text-ink">{z.name}</span><span className="block text-2xs text-muted">{kindLabel(z.kind)}</span></span>
                  {mutedNow.includes(z.id) && <Badge tone="warn">Muted</Badge>}
                </div>
                <div className="mt-2 -ml-3 flex flex-wrap gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setDraft({ id: z.id, name: z.name, kind: z.kind, points: z.polygon })}>Change</Button>
                  <Can perm="incidents.manage">
                    {mutedNow.includes(z.id)
                      ? <ActionButton size="sm" variant="ghost" label="Unmute" done={`${z.name} is on again.`} action={muteZone.bind(null, siteId, z.id, 0)} />
                      : <ActionButton size="sm" variant="ghost" label="Mute 1 hour" done={`${z.name} is muted for 1 hour.`} action={muteZone.bind(null, siteId, z.id, 60)} />}
                  </Can>
                  <ActionButton size="sm" variant="ghost" label="Delete" done="Zone deleted." action={deleteZone.bind(null, siteId, z.id)}
                    confirm={{ title: `Delete ${z.name}?`, body: "Its rules are deleted too. Old incidents stay.", button: "Delete zone" }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
