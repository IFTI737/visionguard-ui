"use client";

/**
 * Gateway demo. A browser cannot open an RTSP camera stream; on a real site the gateway
 * (a Raspberry Pi or mini PC on the same network) reads the camera and sends frames to the AI.
 * This walks through those steps with the address the visitor types, as a simulation.
 */
import Link from "next/link";
import { Check, CircleAlert, LoaderCircle, Router } from "lucide-react";
import { useEffect, useState } from "react";
import { isPrivateIPv4, isValidIPv4, rtspPreview } from "@/lib/ip";

const STEPS = [
  "Gateway online: Home gateway (Raspberry Pi 5) at 192.168.0.50",
  "Reaching the camera on your network",
  "Stream found: H.264, 1280 × 720, 15 frames a second",
  "Sending frames to the AI",
];

export function GatewayDemo({ liveHref }: { liveHref: string }) {
  const [ip, setIp] = useState("192.168.0.64");
  const [port, setPort] = useState("554");
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (step < 0 || step >= STEPS.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), 900);
    return () => clearTimeout(t);
  }, [step]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = ip.trim().replace(/\.+$/, "");
    const p = Number(port);
    if (!isValidIPv4(clean)) return setError("That is not an IP address. It looks like 192.168.0.64, four numbers with dots.");
    if (!Number.isInteger(p) || p < 1 || p > 65535) return setError("The port is a number from 1 to 65535. Most cameras use 554.");
    setError(null);
    setIp(clean);
    setStep(0);
  };

  const done = step >= STEPS.length;
  const warn = isValidIPv4(ip.trim()) && !isPrivateIPv4(ip.trim());

  return (
    <section aria-labelledby="gw-demo" className="mb-6 rounded-sheet border border-line bg-paper p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-brand-dark"><Router className="size-5" aria-hidden /></span>
        <div>
          <h2 id="gw-demo" className="type-heading text-lg text-ink">Connect a camera through the gateway</h2>
          <p className="max-w-[62ch] text-sm text-muted">
            Type the camera&rsquo;s address from the DVR or the camera box. The gateway on your network reads the stream; this demo shows each step.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem_auto] sm:items-end">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">Camera IP address
          <input value={ip} onChange={(e) => { setIp(e.target.value); setStep(-1); }} inputMode="decimal" autoComplete="off"
            className="h-10 rounded-ctl border border-line-strong bg-paper px-3 font-mono text-[0.9375rem] font-normal text-ink focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">Port
          <input value={port} onChange={(e) => { setPort(e.target.value); setStep(-1); }} inputMode="numeric"
            className="h-10 rounded-ctl border border-line-strong bg-paper px-3 font-mono text-[0.9375rem] font-normal text-ink focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none" />
        </label>
        <button type="submit" disabled={step >= 0 && !done}
          className="h-10 rounded-full bg-action px-5 text-sm font-medium text-on-action hover:bg-action-hover disabled:opacity-60">
          {done ? "Test again" : step >= 0 ? "Connecting…" : "Connect"}
        </button>
      </form>
      <p className="mt-2 text-xs text-muted">Stream address the gateway will open: <span className="font-mono text-ink-2">{rtspPreview(ip.trim() || "0.0.0.0", Number(port) || 554)}</span></p>
      {error && <p role="alert" className="mt-3 flex items-start gap-2 text-sm text-danger"><CircleAlert className="mt-0.5 size-4 shrink-0" />{error}</p>}
      {warn && !error && <p className="mt-3 text-sm text-warn">This is a public address. Cameras are usually on the local network (192.168.x.x or 10.x.x.x), which only the gateway can reach.</p>}

      {step >= 0 && (
        <ol aria-live="polite" className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-3 text-sm transition-opacity ${i <= step ? "opacity-100" : "opacity-40"}`}>
              {i < step ? <Check className="size-4 text-success" aria-hidden /> : i === step ? <LoaderCircle className="size-4 animate-spin text-brand" aria-hidden /> : <span className="size-4 rounded-full border border-line-strong" aria-hidden />}
              <span className={i <= step ? "text-ink" : "text-muted"}>{i === 1 ? `Reaching the camera at ${ip}:${port}` : s}</span>
            </li>
          ))}
          {done && (
            <li className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-panel bg-success-tint px-4 py-3 text-sm text-success">
              <span>Camera added and online. It is being watched now.</span>
              <Link href={liveHref} className="font-medium underline underline-offset-4">Try live detection</Link>
            </li>
          )}
        </ol>
      )}
    </section>
  );
}
