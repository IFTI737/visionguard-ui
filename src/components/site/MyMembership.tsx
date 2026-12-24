"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Select } from "@/components/ui/Field";
import { KeyValue, Panel } from "@/components/ui/Panel";
import type { Access } from "@/lib/api/types";
import { ROLE_LABEL, type Permission } from "@/lib/permissions";
import { useViewer, useViewerReady } from "@/lib/session";
import { saveNotifyPrefs } from "@/resources/site/service/site.actions";

const MAY: Record<Permission, string> = {
  "site.manage": "Change or delete the site", "billing.manage": "Plans and payments", "members.manage": "Invite and remove people", "cameras.manage": "Add and remove cameras", "zones.manage": "Draw zones",
  "rules.manage": "Set rules", "live.view": "See the cameras", "recordings.view": "Watch recordings", "incidents.view": "See incidents", "incidents.manage": "Handle incidents", "alerts.send": "Send alerts",
  "alerts.receive": "Get alerts", "chat.use": "Team chat", "reports.view": "Reports and exports",
};
const QUIET = [{ value: "", label: "Never" }, { value: "22:00-06:00", label: "22:00 to 06:00" }, { value: "23:00-07:00", label: "23:00 to 07:00" }, { value: "00:00-06:00", label: "00:00 to 06:00" }];

export function MyMembership({ siteId, notify }: { siteId: string; notify: Access["notify"] }) {
  const me = useViewer();
  const ready = useViewerReady();
  const { pending, error, run } = useAction("Saved.");
  if (!ready) return null;
  const quiet = notify.quiet ? `${notify.quiet.from}-${notify.quiet.to}` : "";
  return (
    <div className="grid max-w-5xl gap-6 lg:grid-cols-2 lg:items-start">
      <form onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => saveNotifyPrefs(siteId, form)); }}>
        <Panel title="How should we reach you?">
          {error && <div className="mb-4"><FormError>{error}</FormError></div>}
          <Checkbox label="In the app (always on)" checked disabled readOnly />
          <Checkbox name="webpush" label="Browser notifications" defaultChecked={!notify.off.includes("webpush")} />
          <Checkbox name="telegram" label="Telegram" defaultChecked={!notify.off.includes("telegram")} />
          <Checkbox name="call" label="Phone calls for serious alerts" defaultChecked={!notify.off.includes("call")} />
          <div className="mt-4"><Field label="Don’t disturb me" htmlFor="qh" hint="Critical alerts still come through."><Select id="qh" name="quiet" defaultValue={quiet}>
            {QUIET.map((q) => <option key={q.value} value={q.value}>{q.label}</option>)}
            {quiet && !QUIET.some((q) => q.value === quiet) && <option value={quiet}>{quiet.replace("-", " to ")}</option>}
          </Select></Field></div>
          <div className="mt-5 flex items-center gap-4"><Button type="submit" disabled={pending}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Save</Button><Link href="/account/notifications" className="text-sm font-medium text-brand hover:underline">Connect Telegram</Link></div>
        </Panel>
      </form>
      <Panel title="What you may do here">
        <KeyValue rows={[["Role", ROLE_LABEL[me.siteRole]], ["Areas", me.areas ? me.areas.join(", ") : "The whole site"]]} />
        <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1.5 border-t border-line pt-4 text-sm text-ink-2 sm:grid-cols-2">{me.permissions.map((p) => <li key={p}>{MAY[p]}</li>)}</ul>
      </Panel>
    </div>
  );
}
