import type { Metadata } from "next";
import { listMembers } from "@/lib/api";
import { CallList } from "@/components/site/CallList";
import { DialogButton } from "@/components/ui/Actions";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { addContact } from "@/resources/site/service/site.actions";

export const metadata: Metadata = { title: "Call list" };

export default async function CallListPage({ params }: PageProps<"/sites/[siteId]/members/call-list">) {
  const { siteId } = await params;
  const members = (await listMembers(siteId)).filter((m) => m.status === "active").map((m) => ({ id: m.id, name: m.displayName, phone: m.phone, role: m.role, priority: m.callPriority }));
  const onList = members.filter((m) => m.priority !== null).sort((a, b) => a.priority! - b.priority!);
  return (
    <RequirePermission perm="members.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Call list" description="When nobody answers a serious alert, VisionGuard phones these people in this order until one presses 1."
        actions={<DialogButton variant="secondary" label="Add a phone contact" title="Add a phone contact" description="For a neighbour or relative without the app. They only get calls." submit="Add contact" done="Contact added. Put them on the list below." action={addContact.bind(null, siteId)}
          fields={[{ name: "displayName", label: "Name", required: true, minLength: 2, placeholder: "Selim (caretaker)" }, { name: "phone", label: "Mobile number", type: "tel", required: true, placeholder: "01711 000111" }]} />} />
      {/* A new key after saving or adding makes the list start again from what the server has. */}
      <CallList key={onList.map((m) => m.id).join() + members.length} siteId={siteId} onList={onList} others={members.filter((m) => m.priority === null)} />
    </RequirePermission>
  );
}
