import type { Metadata } from "next";
import { getMe } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { DialogButton } from "@/components/ui/Actions";
import { changePassword, setTwoFactor } from "@/resources/user/service/user.actions";

export const metadata: Metadata = { title: "Security" };

export default async function SecurityPage() {
  const me = await getMe();
  return (
    <>
      <PageHeader title="Security" />
      <div className="flex max-w-2xl flex-col gap-6">
        <Panel title="Password" description="Changing it logs you out everywhere, on this device too.">
          <DialogButton variant="secondary" label="Change password" title="Change password" submit="Change password" done="Password changed." action={changePassword}
            fields={[
              { name: "currentPassword", label: "Current password", type: "password", required: true },
              { name: "newPassword", label: "New password", type: "password", required: true, minLength: 8, hint: "At least 8 characters." },
            ]} />
        </Panel>
        <Panel title={<span className="flex items-center gap-2">Two-step login {me.twoFactorEnabled ? <Badge tone="success" dot>On</Badge> : <Badge>Off</Badge>}</span>}
          description="After your password, we email you a code to type in.">
          <DialogButton variant={me.twoFactorEnabled ? "ghost" : "primary"} label={me.twoFactorEnabled ? "Turn off" : "Turn on"} title={me.twoFactorEnabled ? "Turn off two-step login" : "Turn on two-step login"} description="Type your password to confirm it is you."
            submit={me.twoFactorEnabled ? "Turn off" : "Turn on"} done={me.twoFactorEnabled ? "Two-step login is off." : "Two-step login is on."} action={setTwoFactor.bind(null, !me.twoFactorEnabled)}
            fields={[{ name: "password", label: "Password", type: "password", required: true }]} />
        </Panel>
      </div>
    </>
  );
}
