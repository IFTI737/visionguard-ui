import type { Metadata } from "next";
import Link from "next/link";
import { listCameras, listIncidents, listZones } from "@/lib/api";
import { cameraProblem, feed } from "@/lib/feed";
import { LiveDetector } from "@/components/live/LiveDetector";
import { ActionButton } from "@/components/ui/Actions";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { VideoWell } from "@/components/ui/VideoWell";
import { takeSnapshot } from "@/resources/camera/service/camera.actions";

export const metadata: Metadata = { title: "Live view" };

export default async function LivePage({ params }: PageProps<"/sites/[siteId]/live">) {
  const { siteId } = await params;
  const [cameras, zones, open] = await Promise.all([listCameras(siteId), listZones(siteId), listIncidents(siteId, "open")]);
  return (
    <RequirePermission perm="live.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Live view" description="Lime boxes are what the AI sees. A zone turns red while an incident is open in it." />
      {cameras.length === 0 && <Panel flush><EmptyState title="No cameras yet" body="Add one from Cameras and its picture appears here." /></Panel>}
      <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {cameras.map((c, i) => {
          const zone = zones.find((z) => z.cameraId === c.id);
          return (
            <li key={c.id} className="overflow-hidden rounded-panel border border-line bg-paper">
              <VideoWell {...feed(c)} zone={zone?.polygon} zoneAlert={open.items.some((o) => o.cameraId === c.id)} priority={i < 2} sizes="(min-width: 1536px) 33vw, (min-width: 768px) 50vw, 100vw" />
              <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
                <Link href={`/sites/${siteId}/cameras/${c.id}`} className="min-w-0 truncate text-sm text-muted hover:text-ink">{c.status === "online" ? (zone ? `Watching “${zone.name}”` : "No zone drawn") : cameraProblem(c)}</Link>
                {c.status === "online" && <ActionButton size="sm" variant="ghost" label="New picture" done={`Asked ${c.name} for a picture. It arrives within 30 seconds.`} action={takeSnapshot.bind(null, siteId, c.id)} />}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-10"><LiveDetector /></div>
    </RequirePermission>
  );
}
