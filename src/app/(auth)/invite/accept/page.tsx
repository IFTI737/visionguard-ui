import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SimpleForm } from "@/components/auth/SimpleForm";
import { KeyValue } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Accept invite" };

export default function AcceptInvitePage() {
  return (
    <>
      <AuthHeading title="Join Rahim's House" body="Rahim Uddin invited you to help watch this site." />
      <div className="mb-6 rounded-panel border border-line p-4">
        <KeyValue rows={[["Site", "Rahim's House, Uttara"], ["Your role", "Guard"], ["Areas", "Front gate, Side walkway"]]} />
      </div>
      <SimpleForm submit="Accept and open the site" next="/sites/uttara-home" signInAs="guard" fields={[]} />
    </>
  );
}
