import type { Metadata } from "next";
import { listUsers } from "@/lib/api";
import { dateOnly, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { AdminOnly } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const users = await listUsers();
  return (
    <>
      <PageHeader title="Users" description="Everyone with a VisionGuard login." />
      <Panel flush>
        <DataTable label="Users"
          filters={[{ label: "Customers", value: "customer" }, { label: "Staff", value: "staff" }]}
          columns={[{ header: "User" }, { header: "Role" }, { header: "Status" }, { header: "Joined", hideOnMobile: true }, { header: "" }]}
          rows={users.map((u) => ({
            key: u.id, filter: u.role === "customer" ? "customer" : "staff",
            cells: [
              <span key="n"><span className="block font-medium text-ink">{u.name}</span><span className="block text-2xs text-muted">{u.email}</span></span>,
              <Badge key="r" tone={u.role === "customer" ? "neutral" : "brand"}>{humanize(u.role)}</Badge>,
              <StatusBadge key="s" status={u.status} />,
              <span key="j" className="text-muted">{dateOnly(u.createdAt)}</span>,
              <span key="a" className="flex justify-end">
                <AdminOnly>
                  <DialogButton size="sm" variant="ghost" label="Edit" title={`Edit ${u.name}`} submit="Save" done="User updated."
                    fields={[
                      { name: "role", label: "Platform role", type: "select", options: ["Customer", "Support", "Admin"], defaultValue: humanize(u.role) },
                      { name: "status", label: "Status", type: "select", options: ["Active", "Blocked"], defaultValue: humanize(u.status) },
                    ]} />
                </AdminOnly>
              </span>,
            ],
          }))} />
      </Panel>
    </>
  );
}
