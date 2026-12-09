import type { Metadata } from "next";
import { getSessions } from "@/lib/api";
import { ago } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { DemoAction } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Sessions" };

export default async function SessionsPage() {
  const sessions = await getSessions();
  return (
    <>
      <PageHeader title="Where you're logged in" description="Log out of any device you don't recognise."
        actions={<DemoAction variant="secondary" label="Log out everywhere else" done="Logged out of 2 other devices." />} />
      <Panel flush className="max-w-3xl">
        <ul className="divide-y divide-line">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-medium text-ink">{s.device}{s.current && <Badge tone="brand">This device</Badge>}</span>
                <span className="block text-2xs text-muted">{s.location} · active {ago(s.lastUsedAt)}</span>
              </span>
              {!s.current && <DemoAction size="sm" variant="ghost" label="Log out" done={`Logged out of ${s.device}.`} />}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
