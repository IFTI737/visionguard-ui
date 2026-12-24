"use client";

/**
 * Live detection demo: real person detection in the browser (YOLOv8n, onnxruntime-web),
 * on a sample photo, this computer's camera, or a phone paired by QR code.
 * A person standing in the zone for a moment opens an incident: sound, snapshot and a toast.
 * Nothing is uploaded; the model runs on this device.
 */
import Image from "next/image";
import QRCode from "qrcode";
import { Camera, CircleAlert, ImageIcon, LoaderCircle, Pencil, Smartphone, Trash2, Check } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { detectPeopleIn, loadDetector } from "@/lib/detector";
import { overlapFraction, pointInPolygon, pointerToPoint } from "@/lib/geometry";
import { formatCode, newPairingCode, phonePageUrl } from "@/lib/pairing";
import { stopPhoneLink, usePhoneLink, type LinkState } from "@/lib/phoneLink";
import { playAlertSound, unlockAudio } from "@/lib/alertSound";
import { isLive } from "@/lib/data-source";
import { toast } from "@/components/ui/Toast";
import type { PersonBox, Point } from "@/types";

type Source = "sample" | "webcam" | "phone";
type ModelState = "loading" | "ready" | "error";
interface Incident { id: number; at: Date; snapshot: string; people: number }

const DEFAULT_ZONE: Point[] = [[0.55, 0.32], [0.82, 0.3], [0.9, 0.98], [0.6, 0.98]];
const SAMPLES = [
  { src: "/demo/walkway-person.jpg", label: "Someone on the walkway" },
  { src: "/demo/walkway-empty.jpg", label: "Empty walkway" },
];
/** A person must stay in the zone this long before it counts, so a passing glitch does not alert. */
const DWELL_MS = 800;
/** After an alert, wait this long before the next one. */
const COOLDOWN_MS = 15000;

const inZone = (b: PersonBox, zone: Point[]) =>
  zone.length >= 3 && (pointInPolygon([(b.x0 + b.x1) / 2, b.y1], zone) || overlapFraction(b, zone) >= 0.35);

export function LiveDetector() {
  const [source, setSource] = useState<Source>("sample");
  const [sample, setSample] = useState(0);
  const [model, setModel] = useState<ModelState>("loading");
  const [people, setPeople] = useState<PersonBox[]>([]);
  const [ms, setMs] = useState<number | null>(null);
  const [zone, setZone] = useState<Point[]>(DEFAULT_ZONE);
  const [draft, setDraft] = useState<Point[] | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [camError, setCamError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const link = usePhoneLink(source === "phone" ? code : null);

  const video = useRef<HTMLVideoElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const insideSince = useRef<number | null>(null);
  const lastAlert = useRef(0);

  // Load the model once, as soon as the panel shows.
  useEffect(() => {
    loadDetector().then(() => setModel("ready"), () => setModel("error"));
  }, []);

  // Webcam: start when chosen, stop the tracks when leaving.
  useEffect(() => {
    if (source !== "webcam") return;
    let stream: MediaStream | null = null;
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then((s) => {
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        if (video.current) { video.current.srcObject = s; void video.current.play(); }
        setStreaming(true);
      })
      .catch(() => setCamError("The browser did not allow the camera. Allow camera access in the address bar and try again."));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
      setStreaming(false);
      setCamError(null);
    };
  }, [source]);

  // Phone: show the received stream once the phone has connected.
  const phoneStream = link?.status === "connected" ? link.stream : null;
  useEffect(() => {
    if (source !== "phone" || !phoneStream || !video.current) return;
    video.current.srcObject = phoneStream;
    void video.current.play();
    setStreaming(true);
    return () => setStreaming(false);
  }, [source, phoneStream]);

  // Stop listening for the phone when leaving phone mode.
  useEffect(() => {
    if (source !== "phone") return;
    return () => stopPhoneLink(code);
  }, [source, code]);

  const snapshot = useCallback((): string => {
    const el = source === "sample" ? img.current : video.current;
    if (!el) return "";
    const w = 320;
    const sw = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth;
    const sh = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight;
    if (!sw || !sh) return "";
    const c = document.createElement("canvas");
    c.width = w;
    c.height = Math.round((w * sh) / sw);
    c.getContext("2d")?.drawImage(el, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.7);
  }, [source]);

  /** Apply one detection result: update boxes and decide whether an incident opens. */
  const onResult = useCallback((found: PersonBox[], took: number) => {
    setPeople(found);
    setMs(took);
    const now = Date.now();
    const hit = found.some((b) => inZone(b, zone));
    if (!hit) { insideSince.current = null; return; }
    insideSince.current ??= now;
    const dwelt = source === "sample" || now - insideSince.current >= DWELL_MS;
    if (dwelt && now - lastAlert.current > COOLDOWN_MS) {
      lastAlert.current = now;
      setIncidents((list) => [{ id: now, at: new Date(now), snapshot: snapshot(), people: found.length }, ...list].slice(0, 6));
      playAlertSound("urgent");
      toast(isLive ? "Person in the restricted zone. This is a test on your own device, so nobody was told." : "Person in the restricted zone. Karim and Nasrin were told in the app.");
    }
  }, [zone, source, snapshot]);

  // Video sources: run the model in a loop, one frame at a time, about 4 times a second at most.
  useEffect(() => {
    if (model !== "ready" || source === "sample" || !streaming) return;
    let stop = false;
    (async () => {
      while (!stop) {
        const v = video.current;
        if (v && v.readyState >= 2 && v.videoWidth) {
          const r = await detectPeopleIn(v, v.videoWidth, v.videoHeight).catch(() => null);
          if (stop) break;
          if (r) onResult(r.people, r.inferenceMs);
        }
        await new Promise((res) => setTimeout(res, 250));
      }
    })();
    return () => { stop = true; };
  }, [model, source, streaming, onResult]);

  // Sample photo: run the model once per photo.
  const detectSample = useCallback(async () => {
    const el = img.current;
    if (model !== "ready" || !el || !el.naturalWidth) return;
    const r = await detectPeopleIn(el, el.naturalWidth, el.naturalHeight).catch(() => null);
    if (r) onResult(r.people, r.inferenceMs);
  }, [model, onResult]);
  useEffect(() => { if (source === "sample") void detectSample(); }, [source, sample, detectSample]);

  const choose = (s: Source) => {
    unlockAudio();
    setPeople([]);
    setMs(null);
    insideSince.current = null;
    if (s === "phone" && !code) setCode(newPairingCode());
    setSource(s);
  };

  const editing = draft !== null;
  const onFrameClick = (e: React.MouseEvent) => {
    if (!editing || !frame.current) return;
    setDraft([...draft, pointerToPoint(e, frame.current)]);
  };

  const shown = draft ?? zone;
  const hot = !editing && people.some((b) => inZone(b, zone));
  const waitingPhone = source === "phone" && link?.status !== "connected";

  return (
    <section aria-labelledby="live-demo" className="mb-8 rounded-sheet border border-line bg-paper p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="live-demo" className="type-heading text-lg text-ink">Try live detection</h2>
          <p className="text-sm text-muted">The AI runs in this browser. Nothing is uploaded.</p>
        </div>
        <div role="radiogroup" aria-label="Video source" className="flex flex-wrap gap-1 rounded-full border border-line bg-pale p-1">
          {([
            ["sample", "Sample photo", ImageIcon],
            ["webcam", "This computer's camera", Camera],
            ["phone", "Phone camera", Smartphone],
          ] as const).map(([key, label, Icon]) => (
            <button key={key} type="button" role="radio" aria-checked={source === key} onClick={() => choose(key)}
              className={`flex h-9 items-center gap-2 rounded-full px-3.5 text-sm transition-colors ${
                source === key ? "bg-paper font-medium text-ink shadow-sm" : "text-ink-2 hover:text-ink"}`}>
              <Icon className="size-4" aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <div ref={frame} onClick={onFrameClick}
            className={`relative aspect-video overflow-hidden rounded-panel bg-night text-white ${editing ? "cursor-crosshair" : ""}`}>
            {source === "sample" && (
              <Image ref={img} key={SAMPLES[sample].src} src={SAMPLES[sample].src} alt={SAMPLES[sample].label} fill sizes="(min-width: 1280px) 60vw, 100vw"
                className="object-cover" onLoad={() => void detectSample()} />
            )}
            <video ref={video} muted playsInline aria-label="Live camera"
              className={`absolute inset-0 size-full object-cover ${source === "sample" || waitingPhone ? "hidden" : ""}`} />

            {waitingPhone && code && <PhonePairing code={code} link={link} />}
            {source === "webcam" && camError && (
              <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-white/90">{camError}</p>
            )}

            {!waitingPhone && (
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
                {shown.length >= 2 && (
                  <polygon points={shown.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")}
                    fill={hot ? "rgba(240,98,90,0.26)" : "rgba(200,240,60,0.14)"} stroke={hot ? "#f0625a" : "#c8f03c"}
                    strokeDasharray={editing ? "5 4" : "0"} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
                )}
                {!editing && people.map((b, i) => (
                  <rect key={i} x={b.x0 * 100} y={b.y0 * 100} width={(b.x1 - b.x0) * 100} height={(b.y1 - b.y0) * 100}
                    fill="none" stroke="#c8f03c" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
            )}
            {!editing && !waitingPhone && people.map((b, i) => (
              <span key={i} className="pointer-events-none absolute -translate-y-full bg-signal px-1.5 font-mono text-[11px] leading-5 text-signal-ink"
                style={{ left: `${b.x0 * 100}%`, top: `${b.y0 * 100}%` }}>person {Math.round(b.score * 100)}%</span>
            ))}
            {editing && draft.map(([x, y], i) => (
              <span key={i} aria-hidden className="pointer-events-none absolute size-2.5 -translate-1/2 rounded-full border-2 border-night bg-signal"
                style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />
            ))}

            {!waitingPhone && (
              <span className="absolute top-3 left-3 flex items-center gap-1.5 font-mono text-xs text-white/90">
                {source === "sample" ? "SAMPLE" : <><span className="size-1.5 rounded-full bg-danger" /> LIVE</>}
                {" · "}{source === "phone" ? "PHONE" : source === "webcam" ? "WEBCAM" : "SIDE WALKWAY"}
              </span>
            )}
            {hot && (
              <span role="status" className="absolute top-3 right-3 rounded-full bg-[#c0322b] px-3 py-1 text-sm font-medium text-white">Person in zone</span>
            )}
            {editing && (
              <span className="absolute inset-x-3 bottom-3 rounded-panel bg-night/80 px-3 py-2 text-center text-sm text-white">
                Click on the picture to add corners. {draft.length < 3 ? `${3 - draft.length} more to go.` : "Press Save zone when done."}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {source === "sample" && SAMPLES.map((s, i) => (
              <button key={s.src} type="button" onClick={() => setSample(i)} aria-pressed={sample === i}
                className={`h-9 rounded-full border px-3.5 text-sm transition-colors ${sample === i ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-line-strong hover:text-ink"}`}>
                {s.label}
              </button>
            ))}
            <span className="ml-auto flex flex-wrap gap-2">
              {editing ? (
                <>
                  <button type="button" onClick={() => setDraft([])} className="flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-sm text-ink-2 hover:text-ink">
                    <Trash2 className="size-4" aria-hidden /> Clear
                  </button>
                  <button type="button" onClick={() => setDraft(null)} className="h-9 rounded-full border border-line px-3.5 text-sm text-ink-2 hover:text-ink">Cancel</button>
                  <button type="button" disabled={draft.length < 3} onClick={() => { setZone(draft); setDraft(null); insideSince.current = null; }}
                    className="flex h-9 items-center gap-1.5 rounded-full bg-action px-4 text-sm font-medium text-on-action hover:bg-action-hover disabled:opacity-50">
                    <Check className="size-4" aria-hidden /> Save zone
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setDraft([])} className="flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-sm text-ink-2 hover:text-ink">
                  <Pencil className="size-4" aria-hidden /> Draw the zone
                </button>
              )}
            </span>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line text-sm">
            <Stat label="Model" value={model === "ready" ? "YOLOv8n ready" : model === "loading" ? "Loading…" : "Could not load"} tone={model === "error" ? "danger" : undefined} />
            <Stat label="Speed" value={ms === null ? "–" : `${Math.round(ms)} ms a frame`} />
            <Stat label="People seen" value={String(people.length)} />
            <Stat label="In the zone" value={hot ? "Yes" : "No"} tone={hot ? "danger" : undefined} />
          </dl>

          <div>
            <h3 className="text-sm font-medium text-ink">Incidents from this demo</h3>
            {incidents.length === 0 ? (
              <p className="mt-2 text-sm text-muted">None yet. Stand in the zone, or pick the sample with someone on the walkway.</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {incidents.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 rounded-panel border border-line p-2">
                    {i.snapshot ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={i.snapshot} alt="Snapshot taken when the incident opened" className="h-12 w-20 rounded object-cover" />
                    ) : <span className="h-12 w-20 rounded bg-night" />}
                    <span className="min-w-0 text-sm">
                      <span className="block font-medium text-ink">Person in the zone</span>
                      <span className="block text-muted tabular-nums">
                        {i.at.toLocaleTimeString("en-GB", { timeZone: "Asia/Dhaka" })} · risk 70
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "danger" }) {
  return (
    <div className="bg-paper px-3 py-2.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`mt-0.5 font-medium ${tone === "danger" ? "text-danger" : "text-ink"}`}>{value}</dd>
    </div>
  );
}

/** QR code and steps for pairing a phone, shown inside the video frame until the phone connects. */
function PhonePairing({ code, link }: { code: string; link: LinkState | null }) {
  const url = phonePageUrl(window.location.origin, code);
  const [qr, setQr] = useState<{ url: string; data: string } | null>(null);
  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, { margin: 1, width: 300, color: { dark: "#0b1229", light: "#ffffff" } })
      .then((data) => { if (!cancelled) setQr({ url, data }); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [url]);
  const host = window.location.hostname;
  const insecure = !window.isSecureContext || host === "localhost" || host === "127.0.0.1";
  const status = link?.status ?? "starting";

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 overflow-y-auto p-5 sm:flex-row sm:gap-8">
      <div className="shrink-0 rounded-panel bg-white p-2.5">
        {qr && qr.url === url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr.data} alt={`QR code that opens ${url}`} width={168} height={168} className="size-[168px]" />
        ) : <div className="grid size-[168px] place-items-center"><LoaderCircle className="animate-spin text-[#1f74b4]" /></div>}
      </div>
      <div className="max-w-xs text-sm text-white/90">
        <p className="text-base font-semibold text-white">Scan with the phone&rsquo;s camera</p>
        <p className="mt-1">Open the link, tap Start camera and allow access. Code <span className="font-mono text-white">{formatCode(code)}</span>.</p>
        <p className={`mt-3 flex items-start gap-2 ${insecure || status === "error" ? "text-[#f0a09b]" : ""}`}>
          {insecure || status === "error" ? <CircleAlert className="mt-0.5 size-4 shrink-0" /> : <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin" />}
          {insecure
            ? "A phone cannot open localhost, and phones only allow the camera on https sites. Open the Vercel address of VisionGuard to pair a phone."
            : status === "linking" ? "Phone found. Starting the video…" : status === "error" ? (link?.error ?? "Pairing problem, retrying…") : "Waiting for the phone. Keep this page open."}
        </p>
      </div>
    </div>
  );
}
