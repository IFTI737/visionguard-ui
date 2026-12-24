import type { Metadata } from "next";
import { allIds, getIncidentByToken } from "@/lib/api";
import { clock, dateTime } from "@/lib/format";
import { Logo } from "@/components/shell/Logo";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { KeyValue } from "@/components/ui/Panel";
import { VideoWell } from "@/components/ui/VideoWell";

export const metadata: Metadata = { title: "Shared incident", robots: { index: false } };

export async function generateStaticParams() {
  return allIds.shareTokens.map((token) => ({ token }));
}

export default async function SharedIncidentPage({ params }: PageProps<"/share/incident/[token]">) {
  const { token } = await params;
  const inc = await getIncidentByToken(token);
  return (
    <div className="min-h-dvh bg-pale">
      <header className="border-b border-line bg-paper px-5 py-3"><Logo /></header>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {!inc ? (
          <div className="py-10">
            <h1 className="type-heading text-2xl text-ink">This link has expired</h1>
            <p className="mt-2 text-muted">Shared incident links work for a limited time. Ask the person who sent it for a new one.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted">Shared with you from a VisionGuard site</p>
            <h1 className="type-heading mt-1 text-2xl text-ink">{inc.title}</h1>
            <div className="mt-3 flex gap-2"><StatusBadge status={inc.status} /><SeverityBadge severity={inc.severity} /></div>
            {inc.snapshot && <div className="mt-6">
              <VideoWell src={inc.snapshot} alt={`Snapshot of ${inc.title}`} name="Snapshot" time={clock(inc.startedAt)} live={false} label="SNAPSHOT"
                boxes={inc.boxes} priority />
            </div>}
            <div className="mt-6 rounded-panel border border-line bg-paper p-5">
              <KeyValue rows={[["Started", dateTime(inc.startedAt)], ["Risk score", `${inc.riskScore} of 100`], ...(inc.reasons.length ? [["Why", inc.reasons.map((r) => r.text).join("; ")] as [string, string]] : [])]} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
