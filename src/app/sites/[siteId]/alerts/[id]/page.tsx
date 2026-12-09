import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageSquare, Phone, Smartphone, Send } from "lucide-react";
import { getAlert, listAlerts } from "@/lib/api";
import { dateTime } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { RequirePermission, Can } from "@/components/ui/Can";
import { DemoAction } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Alert" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  const { items } = await listAlerts(params.siteId);
  return items.map((a) => ({ id: a.id }));
}

const CHANNEL = {
  inapp: { label: "In the app", icon: Smartphone },
  webpush: { label: "Browser notification", icon: MessageSquare },
  telegram: { label: "Telegram", icon: Send },
  call: { label: "Phone call", icon: Phone },
} as const;

export default async function AlertPage({ params }: PageProps<"/sites/[siteId]/alerts/[id]">) {
  const { siteId, id } = await params;
  const a = await getAlert(siteId, id);
  if (!a) notFound();
  const base = `/sites/${siteId}`;
  return (
    <RequirePermission perm="alerts.receive" backHref={base}>
      <PageHeader
        back={{ href: `${base}/alerts`, label: "Alerts" }}
        title={a.title}
        meta={<><StatusBadge status={a.status} /><SeverityBadge severity={a.severity} /></>}
        actions={a.status === "active" && (
          <>
            <DemoAction variant="primary" label="I've seen it" done="Acknowledged. The phone call step is cancelled." />
            <Can perm="alerts.send"><DemoAction variant="ghost" label="Cancel alert" done="Alert cancelled." /></Can>
          </>
        )}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="Who was told, and how" flush>
          <ol className="divide-y divide-line">
            {a.deliveries.map((d, i) => {
              const c = CHANNEL[d.channel];
              const Icon = c.icon;
              return (
                <li key={i} className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-pale text-ink-2"><Icon className="size-4" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{c.label} → {d.to}</span>
                    <span className="block text-2xs text-muted">{dateTime(d.at)}</span>
                  </span>
                  <span className="text-sm text-ink-2">{d.result}</span>
                </li>
              );
            })}
          </ol>
        </Panel>
        <Panel title="Details">
          <KeyValue rows={[
            ["Message", a.body],
            ["Risk score", a.riskScore || "—"],
            ["Sent", dateTime(a.createdAt)],
            ["Current step", a.currentStep === 1 ? "1 · App, browser and Telegram" : "2 · Phone call list"],
            ["Seen by", a.acknowledgedBy ?? "Nobody yet"],
          ]} />
        </Panel>
      </div>
    </RequirePermission>
  );
}
