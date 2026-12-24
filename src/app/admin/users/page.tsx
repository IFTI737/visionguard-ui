import type { Metadata } from "next";
import { listUsers } from "@/lib/api";
import { dateOnly, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { AdminOnly } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";
import { updateUser } from "@/resources/admin/service/admin.actions";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const users = await listUsers();
  return (
    <>
      <PageHeader title="Users" description="Everyone with a VisionGuard login." />
      <Panel flush>
        <DataTable label="Users" empty={<EmptyState title="Nobody here" body="Pick another filter above." />}
          filters={[{ label: "Customers", value: "customer" }, { label: "Staff", value: "staff" }]}
          columns={[{ header: "User" }, { header: "Role" }, { header: "Status" }, { header: "Joined", hideOnMobile: true }, { header: "" }]}
          rows={users.map((u) => ({
            key: u.id, filter: u.role === "customer" ? "customer" : "staff",
            cells: [
              <span key="n"><span className="block font-medium">{u.name}</span><span className="block text-2xs text-muted">{u.email}</span></span>,
              <Badge key="r" tone={u.role === "customer" ? "neutral" : "brand"}>{humanize(u.role)}</Badge>,
              u.status === "active" ? <StatusBadge key="s" status="active" /> : <Badge key="s" tone="danger">Blocked</Badge>,
              <span key="j" className="text-muted">{dateOnly(u.createdAt)}</span>,
              <span key="a" className="flex justify-end">
                <AdminOnly>
                  <DialogButton size="sm" variant="ghost" label="Edit" title={`Edit ${u.name}`} submit="Save" done="User updated. It applies to their next click." action={updateUser.bind(null, u.id)}
                    fields={[
                      { name: "platformRole", label: "Platform role", type: "select", options: ["customer", "support", "admin"].map((v) => ({ value: v, label: humanize(v) })), defaultValue: u.role },
                      { name: "status", label: "Can they log in?", type: "select", options: [{ value: "active", label: "Yes" }, { value: "disabled", label: "No, block this account" }], defaultValue: u.status },
                    ]} />
                </AdminOnly>
              </span>,
            ],
          }))} />
      </Panel>
    </>
  );
}
