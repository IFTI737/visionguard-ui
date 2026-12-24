import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listCameras, listRecordings } from "@/lib/api";
import { ago, seconds } from "@/lib/format";
import { RequirePermission } from "@/components/ui/Can";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Recordings" };

export default async function RecordingsPage({ params }: PageProps<"/sites/[siteId]/recordings">) {
  const { siteId } = await params;
  const [recordings, cameras] = await Promise.all([listRecordings(siteId), listCameras(siteId)]);
  const cameraName = (id: string) => cameras.find((c) => c.id === id)?.name ?? "Deleted camera";
  return (
    <RequirePermission perm="recordings.view" backHref={`/sites/${siteId}`}>
      <PageHeader title="Recordings" description="Video and pictures, newest first. How long they are kept depends on your plan; video of an incident is kept longer." />
      {recordings.length === 0 && <Panel flush><EmptyState title="Nothing recorded yet" body="Video appears here as soon as a camera with recording switched on sends its first minute." /></Panel>}
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {recordings.map((r) => (
          <li key={r.id} className="overflow-hidden rounded-panel border border-line bg-paper">
            <div className="relative aspect-video bg-[#05080c]">
              {r.video ? <video src={r.video} controls preload="metadata" className="size-full object-contain" /> : r.image && (
                <Image src={r.image} alt={`${r.kind === "clip" ? "Clip" : "Picture"} from ${cameraName(r.cameraId)}`} fill unoptimized={r.image.startsWith("http")} className="object-cover" sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw" />
              )}
              {r.durationS && !r.video && <span className="absolute right-2 bottom-2 bg-night/80 px-1.5 font-mono text-[11px] text-white">{seconds(r.durationS)}</span>}
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-3">
              <span><span className="block text-sm font-medium text-ink">{cameraName(r.cameraId)}</span><span className="block text-2xs text-muted">{r.kind === "clip" ? "Video" : "Picture"}, {ago(r.startedAt).toLowerCase()}</span></span>
              {r.incidentId && <Link href={`/sites/${siteId}/incidents/${r.incidentId}`} className="text-sm font-medium text-brand hover:underline">See the incident</Link>}
            </div>
          </li>
        ))}
      </ul>
    </RequirePermission>
  );
}
