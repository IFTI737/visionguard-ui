import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { listCameras, listRecordings } from "@/lib/api";
import { ago, seconds } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequirePermission } from "@/components/ui/Can";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Recordings" };

export default async function RecordingsPage({ params }: PageProps<"/sites/[siteId]/recordings">) {
  const { siteId } = await params;
  const [recs, cams] = await Promise.all([listRecordings(siteId), listCameras(siteId)]);
  const camName = (id: string) => cams.find((c) => c.id === id)?.name ?? "Camera";
  return (
    <RequirePermission perm="recordings.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Recordings" description="Clips are saved around each incident and kept for 7 days on the Standard plan." />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {recs.map((r) => (
          <li key={r.id} className="overflow-hidden rounded-panel border border-line bg-paper">
            <div className="relative aspect-video bg-night">
              <Image src={r.image} alt={`${r.kind === "clip" ? "Clip" : "Snapshot"} from ${camName(r.cameraId)}`} fill className="object-cover" sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw" />
              {r.durationS && <span className="absolute right-2 bottom-2 bg-night/80 px-1.5 font-mono text-[11px] text-white">{seconds(r.durationS)}</span>}
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-3">
              <span>
                <span className="block text-sm font-medium text-ink">{camName(r.cameraId)}</span>
                <span className="block text-2xs text-muted">{ago(r.startedAt)}</span>
              </span>
              {r.incidentId ? (
                <Link href={`/sites/${siteId}/incidents/${r.incidentId}`} className="text-sm font-medium text-brand hover:underline">Incident</Link>
              ) : (
                <Badge>Snapshot</Badge>
              )}
            </div>
          </li>
        ))}
      </ul>
    </RequirePermission>
  );
}
