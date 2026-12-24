import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allIds, getAdminSite, getTemplates } from "@/lib/api";
import { ago, humanize } from "@/lib/format";
import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badge";
import { AdminOnly } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { KeyValue, Panel } from "@/components/ui/Panel";
import { addCustomPack, suspendSite, unsuspendSite } from "@/resources/admin/service/admin.actions";

export const metadata: Metadata = { title: "Site" };

export async function generateStaticParams() {
  return allIds.adminSites.map((id) => ({ id }));
}

export default async function AdminSitePage({ params }: PageProps<"/admin/sites/[id]">) {
  const { id } = await params;
  const [site, templates] = await Promise.all([getAdminSite(id), getTemplates()]);
  if (!site) notFound();
  return (
    <>
      <PageHeader back={{ href: "/admin/sites", label: "Sites" }} title={site.name} meta={<StatusBadge status={site.status} />}
        actions={<AdminOnly>
          <DialogButton variant="secondary" label="Add a custom pack" title="Add a custom pack" description="Only this site gets it. It is made from rules that already exist." submit="Add pack" done="Custom pack added." action={addCustomPack.bind(null, id)}
            fields={[
              { name: "name", label: "Name", required: true, minLength: 2, placeholder: "Pond edge" }, { name: "taka", label: "Taka a month", type: "number", required: true, placeholder: "800" },
              { name: "templateCodes", label: "Rules in it", type: "checklist", options: templates.map((t) => ({ value: t.code, label: t.name })) },
            ]} />
          {site.status === "suspended" ? <ActionButton variant="primary" label="Open the site again" done="The site is open. Monitoring goes on." action={unsuspendSite.bind(null, id)} /> : (
            <ActionButton variant="danger" label="Suspend" done="Site suspended." action={suspendSite.bind(null, id)} confirm={{ title: `Suspend ${site.name}?`, body: "Monitoring stops and members can’t open the site until you undo this. It is written to the audit log.", button: "Suspend site" }} />
          )}
        </AdminOnly>} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
        <Panel title="Summary">
          <KeyValue rows={[["Kind", humanize(site.kind)], ["Plan", site.plan ?? "None"], ["Payment", site.subscriptionStatus ? <StatusBadge key="p" status={site.subscriptionStatus} /> : "–"], ["Cameras", site.cameras], ["People", site.members], ["Open incidents", site.openIncidents]]} />
        </Panel>
        <Panel title="Latest incidents" description="Titles only. Staff never see a customer’s pictures." flush>
          {site.recentIncidents.length === 0 && <p className="px-5 py-5 text-sm text-muted">None yet.</p>}
          <ul className="divide-y divide-line">
            {site.recentIncidents.map((i) => (
              <li key={i.title + i.startedAt} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 py-3 text-sm sm:px-5"><span className="min-w-0 flex-1 truncate font-medium text-ink">{i.title}</span><SeverityBadge severity={i.severity} /><StatusBadge status={i.status} /><span className="text-muted">{ago(i.startedAt)}</span></li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
