import { cache } from "react";
import { apiFind, apiOptional } from "@/lib/api-client";
import type { Box, Clip, Recording } from "@/lib/api/types";

export interface ApiDetection { cls: string; conf: number; box: [number, number, number, number] }
interface ApiSnapshot { id: string; cameraId: string; incidentId: string | null; capturedAt: string; detections: ApiDetection[]; url: string }
interface ApiSegment { url: string; startedAt: string; durationMs: number; playFromMs: number; playToMs: number }

export const toBoxes = (detections: ApiDetection[] | undefined): Box[] =>
  (detections ?? []).map(({ cls, conf, box: [x, y, w, h] }) => ({ x, y, w, h, label: `${cls.replace(/_/g, " ")} ${Math.round(conf * 100)}%` }));

/** GET /sites/:siteId/snapshots: the newest 50 pictures. Each link works for 5 minutes. */
export const listSnapshots = cache((siteId: string) => apiOptional<ApiSnapshot[]>(`/sites/${siteId}/snapshots`, []));

/** GET /sites/:siteId/snapshots?incidentId= */
export const incidentSnapshot = cache(async (siteId: string, incidentId: string) =>
  (await apiOptional<ApiSnapshot[]>(`/sites/${siteId}/snapshots?incidentId=${incidentId}`, [])).at(-1) ?? null,
);

/** GET /sites/:siteId/incidents/:id/clip (needs recordings.view) */
export async function getClip(siteId: string, incidentId: string): Promise<Clip | null> {
  const clip = await apiOptional<{ complete: boolean; segments: ApiSegment[] } | null>(`/sites/${siteId}/incidents/${incidentId}/clip`, null);
  return clip?.segments.length ? { complete: clip.complete, segments: clip.segments.map(({ url, playFromMs, playToMs }) => ({ url, playFromMs, playToMs })) } : null;
}

/** The last 24 hours of video of every camera, and the newest pictures, newest first. */
export async function listRecordings(siteId: string): Promise<Recording[]> {
  const cameras = await apiOptional<{ id: string }[]>(`/sites/${siteId}/cameras`, []);
  const to = new Date();
  const from = new Date(to.getTime() - 24 * 3600_000);
  const range = `from=${from.toISOString()}&to=${to.toISOString()}`;
  const [snapshots, ...videos] = await Promise.all([
    listSnapshots(siteId),
    ...cameras.map((c) => apiFind<{ segments: ApiSegment[] }>(`/sites/${siteId}/cameras/${c.id}/recordings?${range}`)),
  ]);
  const clips = videos.flatMap((video, i) =>
    (video?.segments ?? []).map((s): Recording => ({
      id: `${cameras[i].id}-${s.startedAt}`, cameraId: cameras[i].id, kind: "clip", startedAt: s.startedAt, durationS: Math.round(s.durationMs / 1000), incidentId: null, image: null, video: s.url,
    })),
  );
  const pictures = snapshots.map((s): Recording => ({ id: s.id, cameraId: s.cameraId, kind: "snapshot", startedAt: s.capturedAt, durationS: null, incidentId: s.incidentId, image: s.url, video: null }));
  return [...clips, ...pictures].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
