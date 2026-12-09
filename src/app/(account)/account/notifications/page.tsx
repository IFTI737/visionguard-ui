import type { Metadata } from "next";
import { getEndpoints } from "@/lib/api";
import { dateOnly } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { DemoAction } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const eps = await getEndpoints();
  const hasTelegram = eps.some((e) => e.kind === "telegram");
  return (
    <>
      <PageHeader title="Notification channels" description="Where VisionGuard can reach you. Choose per site which alerts use them, in My membership." />
      <div className="flex max-w-3xl flex-col gap-6">
        <Panel flush>
          <ul className="divide-y divide-line">
            {eps.map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                <Badge tone={e.kind === "telegram" ? "brand" : "neutral"}>{e.kind === "telegram" ? "Telegram" : "Browser"}</Badge>
                <span className="min-w-0 flex-1"><span className="block font-medium text-ink">{e.label}</span><span className="block text-2xs text-muted">Added {dateOnly(e.createdAt)}</span></span>
                <DemoAction size="sm" variant="ghost" label="Remove" done={`${e.label} removed.`} />
              </li>
            ))}
          </ul>
        </Panel>
        <div className="flex flex-wrap gap-2">
          <DemoAction label="Allow notifications in this browser" done="Browser notifications turned on." />
          {!hasTelegram && <DemoAction variant="secondary" label="Link Telegram" done="Open Telegram and press Start in @VisionGuardBot." />}
          {hasTelegram && <DemoAction variant="secondary" label="Link another Telegram" done="Open Telegram and press Start in @VisionGuardBot." />}
        </div>
      </div>
    </>
  );
}
