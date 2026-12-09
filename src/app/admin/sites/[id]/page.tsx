import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getAdminSite } from "@/lib/api";
import { dateOnly, humanize } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, KeyValue } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/Badge";
import { AdminOnly } from "@/components/ui/Can";
import { DemoAction, DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Site" };

export async function generateStaticParams() {
  return allIds.adminSites.map((id) => ({ id }));
}

export default async function AdminSitePage({ params }: PageProps<"/admin/sites/[id]">) {
  const { id } = await params;
  const s = await getAdminSite(id);
  if (!s) notFound();
  return (
    <>
      <PageHeader back={{ href: "/admin/sites", label: "Sites" }} title={s.name} meta={<StatusBadge status={s.status} />}
        actions={<AdminOnly>
          {s.status === "suspended"
            ? <DemoAction variant="primary" label="Unsuspend" done="Site unsuspended. Monitoring resumes." />
            : <DialogButton variant="danger" danger label="Suspend" title={`Suspend ${s.name}?`} description="Monitoring stops and members can't open the site until you unsuspend it."
                submit="Suspend site" done="Site suspended." fields={[{ name: "reason", label: "Reason (goes to the audit log)", type: "textarea", defaultValue: "Unpaid invoice for 30 days." }]} />}
          <DialogButton variant="secondary" label="Add custom pack" title="Add a custom pack" submit="Add pack" done="Custom pack added to the site."
            fields={[{ name: "name", label: "Pack name", defaultValue: "Pond edge (custom)" }, { name: "price", label: "Price per month (Tk)", type: "number", defaultValue: "800" }]} />
        </AdminOnly>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Summary">
          <KeyValue rows={[["Owner", s.owner], ["Plan", humanize(s.plan)], ["Cameras", s.cameras], ["Open incidents", s.openIncidents], ["Customer since", dateOnly(s.createdAt)]]} />
        </Panel>
        <Panel title="Health">
          <KeyValue rows={[["Gateway", "Online, v1.4.2"], ["Cameras online", `${Math.max(s.cameras - 1, 0)} of ${s.cameras}`], ["Alerts today", "3, all acknowledged"], ["False alarm rate", "14%"]]} />
        </Panel>
      </div>
    </>
  );
}
