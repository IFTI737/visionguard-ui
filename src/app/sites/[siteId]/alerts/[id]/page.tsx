import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageSquare, Phone, Smartphone, Send } from "lucide-react";
import { allIds, getAlert } from "@/lib/api";
import { dateTime } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { RequirePermission, Can } from "@/components/ui/Can";
import { ActionButton } from "@/components/ui/Actions";
import { acknowledgeAlert, cancelAlert } from "@/resources/alert/service/alert.actions";

export const metadata: Metadata = { title: "Alert" };

export async function generateStaticParams({ params }: { params: { siteId: string } }) {
  return allIds.alerts.filter((a) => a.siteId === params.siteId).map(({ id }) => ({ id }));
}

const CHANNEL = {
  inapp: { label: "In the app", icon: Smartphone },
  webpush: { label: "Browser notification", icon: MessageSquare },
  telegram: { label: "Telegram", icon: Send },
  call: { label: "Phone call", icon: Phone },
} as const;

const VIA = { app: "in the app", telegram: "on Telegram", webpush: "from a notification", call: "on the phone" };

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
        meta={<><StatusBadge status={`alert_${a.status}`} /><SeverityBadge severity={a.severity} /></>}
        actions={a.status === "active" && (
          <>
            <ActionButton variant="primary" label="I’m checking" done="Done. Nobody will be called." action={acknowledgeAlert.bind(null, siteId, id)} />
            <Can perm="alerts.send"><ActionButton variant="ghost" label="Cancel alert" done="Alert cancelled." action={cancelAlert.bind(null, siteId, id)}
              confirm={{ title: "Cancel this alert?", body: "People who have not seen it yet will not be told.", button: "Cancel alert" }} /></Can>
          </>
        )}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="Who was told, and how" flush>
          {a.deliveries.length === 0 && <p className="px-5 py-5 text-sm text-muted">No message has gone out yet.</p>}
          <ol className="divide-y divide-line">
            {a.deliveries.map((d, i) => {
              const c = CHANNEL[d.channel];
              const Icon = c.icon;
              return (
                <li key={i} className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-pale text-ink-2"><Icon className="size-4" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{d.to}</span>
                    <span className="block text-2xs text-muted">{c.label}, {dateTime(d.at)}</span>
                  </span>
                  <span className="max-w-[45%] text-right text-sm text-ink-2">{d.result}</span>
                </li>
              );
            })}
          </ol>
        </Panel>
        <Panel title="Details">
          <KeyValue rows={[
            ["Message", a.body],
            ["Risk score", a.riskScore ? `${a.riskScore} of 100` : "None, a person sent it"],
            ["Sent", dateTime(a.createdAt)],
            ["Step reached", a.currentStep || "Not started"],
            ["Answered by", a.acknowledgedBy ? `${a.acknowledgedBy}${a.acknowledgedVia ? `, ${VIA[a.acknowledgedVia]}` : ""}` : "Nobody yet"],
          ]} />
        </Panel>
      </div>
    </RequirePermission>
  );
}
