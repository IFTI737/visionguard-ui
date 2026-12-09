import type { Metadata } from "next";
import { getMe } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { DemoAction, DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Security" };

export default async function SecurityPage() {
  const me = await getMe();
  return (
    <>
      <PageHeader title="Security" />
      <div className="flex max-w-2xl flex-col gap-6">
        <Panel title="Password" description="Changing it signs you out everywhere else.">
          <DialogButton variant="secondary" label="Change password" title="Change password" submit="Change password" done="Password changed. Other devices were signed out."
            fields={[
              { name: "current", label: "Current password", type: "password", defaultValue: "Passw0rd!demo" },
              { name: "next", label: "New password", type: "password", defaultValue: "N3wPassw0rd!", hint: "At least 8 characters with a number." },
            ]} />
        </Panel>
        <Panel title={<span className="flex items-center gap-2">Two-step login {me.twoFactorEnabled ? <Badge tone="success" dot>On</Badge> : <Badge>Off</Badge>}</span>}
          description="Ask for a code from an authenticator app when you log in on a new device.">
          {me.twoFactorEnabled
            ? <DemoAction variant="ghost" label="Turn off" done="Two-step login turned off." />
            : <DialogButton label="Turn on" title="Turn on two-step login" description="Scan the code in Google Authenticator or Authy, then type the 6 digits it shows."
                submit="Turn on" done="Two-step login is on." fields={[{ name: "code", label: "6-digit code", defaultValue: "106552" }]} />}
        </Panel>
      </div>
    </>
  );
}
