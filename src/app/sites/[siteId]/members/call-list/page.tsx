import type { Metadata } from "next";
import { listMembers } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequirePermission } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";
import { CallList } from "@/components/site/CallList";

export const metadata: Metadata = { title: "Call list" };

export default async function CallListPage({ params }: PageProps<"/sites/[siteId]/members/call-list">) {
  const { siteId } = await params;
  const members = (await listMembers(siteId)).filter((m) => m.callPriority !== null).sort((a, b) => a.callPriority! - b.callPriority!);
  return (
    <RequirePermission perm="members.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Call list" description="When nobody answers an urgent alert in the app, VisionGuard phones these people in this order until one presses 1."
        actions={<DialogButton label="Add phone contact" title="Add a phone-only contact"
          description="For a neighbour or relative who doesn't use the app. They only get calls."
          submit="Add contact" done="Contact added to the end of the call list."
          fields={[{ name: "name", label: "Name", defaultValue: "Selim (caretaker)" }, { name: "phone", label: "Mobile number", type: "tel", defaultValue: "+880 1411-454545" }]} />} />
      <CallList people={members.map((m) => ({ id: m.id, name: m.displayName, phone: m.phone, role: m.role }))} />
    </RequirePermission>
  );
}
