import type { Metadata } from "next";
import { listAreas } from "@/lib/api";
import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { Can } from "@/components/ui/Can";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { createArea, deleteArea, renameArea } from "@/resources/site/service/site.actions";

export const metadata: Metadata = { title: "Areas" };

export default async function AreasPage({ params }: PageProps<"/sites/[siteId]/areas">) {
  const { siteId } = await params;
  const areas = await listAreas(siteId);
  return (
    <>
      <PageHeader title="Areas" description="Group cameras by place. You can limit a guard to some of them."
        actions={<Can perm="cameras.manage"><DialogButton label="Add area" title="Add an area" submit="Add area" done="Area added." action={createArea.bind(null, siteId)} fields={[{ name: "name", label: "Name", required: true, placeholder: "Back yard" }]} /></Can>} />
      <Panel flush>
        <DataTable label="Areas" columns={[{ header: "Area" }, { header: "Cameras" }, { header: "" }]} empty={<EmptyState title="No areas" body="Add the first one, for example “Ground floor”." />}
          rows={areas.map((a) => ({
            key: a.id,
            cells: [
              <span key="n" className="font-medium">{a.name}</span>, a.cameraCount || "None",
              <span key="x" className="flex justify-end gap-1">
                <Can perm="cameras.manage">
                  <DialogButton size="sm" variant="ghost" label="Rename" title="Rename the area" submit="Save" done="Area renamed." action={renameArea.bind(null, siteId, a.id)} fields={[{ name: "name", label: "Name", defaultValue: a.name, required: true }]} />
                  {a.cameraCount === 0 && <ActionButton size="sm" variant="ghost" label="Delete" done="Area deleted." action={deleteArea.bind(null, siteId, a.id)} confirm={{ title: `Delete ${a.name}?`, body: "It has no cameras, so nothing else changes.", button: "Delete area" }} />}
                </Can>
              </span>,
            ],
          }))} />
      </Panel>
    </>
  );
}
