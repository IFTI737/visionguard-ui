import type { Metadata } from "next";
import { listCameras, listZones } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequirePermission } from "@/components/ui/Can";
import { DemoAction } from "@/components/ui/Actions";
import { VideoWell, WALKWAY_BOXES } from "@/components/ui/VideoWell";
import { ago } from "@/lib/format";
import { LiveDetector } from "@/components/live/LiveDetector";

export const metadata: Metadata = { title: "Live view" };

export default async function LivePage({ params }: PageProps<"/sites/[siteId]/live">) {
  const { siteId } = await params;
  const [cams, zones] = await Promise.all([listCameras(siteId), listZones(siteId)]);
  return (
    <RequirePermission perm="live.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Live view" description="What each camera sees now. Lime boxes are what the AI detected; zones turn red when a rule fires." />
      <LiveDetector />
      <h2 className="type-heading mb-3 text-lg text-ink">All cameras</h2>
      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {cams.map((c, i) => {
          const zone = zones.find((z) => z.cameraId === c.id);
          const person = c.image.includes("person");
          return (
            <li key={c.id} className="overflow-hidden rounded-panel border border-line bg-paper">
              <VideoWell src={c.image} alt={`Live view of ${c.name}`} name={c.name} sourceRef={c.sourceRef}
                time={c.status === "online" ? "14:00:12" : undefined} live={c.status === "online"} label={c.status === "tampered" ? "BLOCKED" : undefined}
                boxes={person ? WALKWAY_BOXES : []} zone={zone?.polygon} zoneAlert={person} priority={i < 2}
                sizes="(min-width: 1536px) 33vw, (min-width: 768px) 50vw, 100vw" />
              <div className="flex items-center justify-between gap-2 px-4 py-2.5">
                <span className="text-sm text-muted">
                  {c.status === "online" ? (zone ? `Zone: ${zone.name}` : "No zone") : c.status === "tampered" ? "Picture is dark. The lens may be covered." : `Offline since ${ago(c.lastSeenAt)}`}
                </span>
                <DemoAction size="sm" variant="ghost" label="Take snapshot" done={`Snapshot saved from ${c.name}.`} />
              </div>
            </li>
          );
        })}
      </ul>
    </RequirePermission>
  );
}
