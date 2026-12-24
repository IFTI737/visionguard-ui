import type { Metadata } from "next";
import { getEndpoints } from "@/lib/api";
import { dateOnly } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { ActionButton } from "@/components/ui/Actions";
import { linkTelegram, removeEndpoint } from "@/resources/user/service/user.actions";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const eps = await getEndpoints();
  const hasTelegram = eps.some((e) => e.kind === "telegram");
  return (
    <>
      <PageHeader title="Notification channels" description="Where VisionGuard can reach you. Choose what each site may use under My alerts." />
      <div className="flex max-w-3xl flex-col gap-6">
        <Panel flush>
          <ul className="divide-y divide-line">
            {eps.length === 0 && <li className="px-5 py-5 text-sm text-muted">Nothing linked yet. Until then, alerts only appear inside the app.</li>}
            {eps.map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                <Badge tone={e.kind === "telegram" ? "brand" : "neutral"}>{e.kind === "telegram" ? "Telegram" : "Browser"}</Badge>
                <span className="min-w-0 flex-1"><span className="block font-medium text-ink">{e.label}</span><span className="block text-2xs text-muted">Added {dateOnly(e.createdAt)}</span></span>
                <ActionButton size="sm" variant="ghost" label="Remove" done={`${e.label} removed.`} action={removeEndpoint.bind(null, e.id)} />
              </li>
            ))}
          </ul>
        </Panel>
        <div className="flex flex-wrap gap-2">
          <ActionButton variant="primary" label={hasTelegram ? "Link another Telegram" : "Link Telegram"} done="Open Telegram and press Start." action={linkTelegram} />
        </div>
      </div>
    </>
  );
}
