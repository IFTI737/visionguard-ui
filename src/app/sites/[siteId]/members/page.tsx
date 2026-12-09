import type { Metadata } from "next";
import { listMembers } from "@/lib/api";
import { dateOnly } from "@/lib/format";
import { ROLE_LABEL, type SiteRole } from "@/lib/permissions";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { RequirePermission } from "@/components/ui/Can";
import { LinkButton } from "@/components/ui/Button";
import { DemoAction, DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Members" };

export default async function MembersPage({ params }: PageProps<"/sites/[siteId]/members">) {
  const { siteId } = await params;
  const members = await listMembers(siteId);
  return (
    <RequirePermission perm="members.manage" backHref={`/sites/${siteId}`}>
      <PageHeader title="Members" description="People who can open this site, and what each one may do."
        actions={<LinkButton href={`/sites/${siteId}/members/invite`}>Invite someone</LinkButton>} />
      <Panel flush>
        <DataTable label="Members"
          filters={[{ label: "Active", value: "active" }, { label: "Invited", value: "invited" }]}
          columns={[{ header: "Person" }, { header: "Role" }, { header: "Status" }, { header: "Joined", hideOnMobile: true }, { header: "" }]}
          rows={members.map((m) => ({
            key: m.id,
            filter: m.status,
            cells: [
              <span key="n"><span className="block font-medium text-ink">{m.displayName}</span><span className="block text-2xs text-muted">{m.email ?? m.phone}</span></span>,
              m.role === "contact" ? <Badge key="r">Phone only</Badge> : <Badge key="r" tone={m.role === "owner" ? "brand" : "neutral"}>{ROLE_LABEL[m.role as SiteRole]}</Badge>,
              <StatusBadge key="s" status={m.status} />,
              <span key="j" className="text-muted">{m.joinedAt ? dateOnly(m.joinedAt) : "—"}</span>,
              m.role === "owner" ? <span key="a" /> : (
                <span key="a" className="flex justify-end gap-1">
                  {m.role !== "contact" && (
                    <DialogButton size="sm" variant="ghost" label="Change role" title={`Change ${m.displayName}'s role`} submit="Save" done="Role updated."
                      fields={[{ name: "role", label: "Role", type: "select", options: ["Manager", "Guard", "Viewer"], defaultValue: ROLE_LABEL[m.role as SiteRole] }]} />
                  )}
                  <DemoAction size="sm" variant="ghost" label="Remove" confirm={`Remove ${m.displayName} from this site?`} done={`${m.displayName} removed.`} />
                </span>
              ),
            ],
          }))} />
      </Panel>
    </RequirePermission>
  );
}
