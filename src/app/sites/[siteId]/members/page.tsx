import type { Metadata } from "next";
import { listMembers } from "@/lib/api";
import { dateOnly } from "@/lib/format";
import { ROLE_OPTIONS } from "@/lib/options";
import { ROLE_LABEL, type SiteRole } from "@/lib/permissions";
import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { StatusBadge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { RequirePermission } from "@/components/ui/Can";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { changeRole, removeMember } from "@/resources/site/service/site.actions";

export const metadata: Metadata = { title: "Members" };

export default async function MembersPage({ params }: PageProps<"/sites/[siteId]/members">) {
  const { siteId } = await params;
  const members = await listMembers(siteId);
  return (
    <RequirePermission perm="members.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Members" description="People who can open this site, and what each one may do." actions={<LinkButton href={`/sites/${siteId}/members/invite`}>Invite someone</LinkButton>} />
      <Panel flush>
        <DataTable label="Members" filters={[{ label: "Active", value: "active" }, { label: "Invited", value: "invited" }]} empty={<EmptyState title="None here" body="Pick another filter above." />}
          columns={[{ header: "Person" }, { header: "Role" }, { header: "Status" }, { header: "Joined", hideOnMobile: true }, { header: "" }]}
          rows={members.map((m) => ({
            key: m.id, filter: m.status,
            cells: [
              <span key="n"><span className="block font-medium">{m.displayName}</span><span className="block text-2xs text-muted">{m.email ?? m.phone}</span></span>,
              m.role === "contact" ? "Phone calls only" : ROLE_LABEL[m.role as SiteRole], <StatusBadge key="s" status={m.status} />, <span key="j" className="text-muted">{m.joinedAt ? dateOnly(m.joinedAt) : "–"}</span>,
              m.role === "owner" ? null : (
                <span key="a" className="flex justify-end gap-1">
                  {m.role !== "contact" && <DialogButton size="sm" variant="ghost" label="Change role" title={`Change ${m.displayName}’s role`} submit="Save" done="Role changed." action={changeRole.bind(null, siteId, m.id)} fields={[{ name: "role", label: "Role", type: "select", options: ROLE_OPTIONS, defaultValue: m.role }]} />}
                  <ActionButton size="sm" variant="ghost" label="Remove" done={`${m.displayName} was removed.`} action={removeMember.bind(null, siteId, m.id)} confirm={{ title: `Remove ${m.displayName}?`, body: "They lose access at once and get no more alerts.", button: "Remove" }} />
                </span>
              ),
            ],
          }))} />
      </Panel>
    </RequirePermission>
  );
}
