import type { Metadata } from "next";
import { listAreas } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { DataTable } from "@/components/ui/DataTable";
import { Can } from "@/components/ui/Can";
import { DialogButton } from "@/components/ui/Actions";

export const metadata: Metadata = { title: "Areas" };

export default async function AreasPage({ params }: PageProps<"/sites/[siteId]/areas">) {
  const { siteId } = await params;
  const areas = await listAreas(siteId);
  return (
    <>
      <PageHeader title="Areas" description="Group cameras by place. Guards can be limited to some areas."
        actions={<Can perm="cameras.manage"><DialogButton label="Add area" title="Add an area" submit="Add area" done="Area added."
          fields={[{ name: "name", label: "Name", defaultValue: "Back yard" }]} /></Can>} />
      <Panel flush>
        <DataTable label="Areas"
          columns={[{ header: "Area" }, { header: "Cameras" }, { header: "" }]}
          rows={areas.map((a) => ({
            key: a.id,
            cells: [
              <span key="n" className="font-medium text-ink">{a.name}</span>,
              a.cameraCount,
              <span key="x" className="flex justify-end gap-1">
                <Can perm="cameras.manage">
                  <DialogButton size="sm" variant="ghost" label="Rename" title="Rename area" submit="Save" done="Area renamed."
                    fields={[{ name: "name", label: "Name", defaultValue: a.name }]} />
                </Can>
              </span>,
            ],
          }))} />
      </Panel>
    </>
  );
}
