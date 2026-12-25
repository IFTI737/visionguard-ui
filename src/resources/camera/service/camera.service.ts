import { cache } from "react";
import { apiGet, apiOptional } from "@/lib/api-client";
import { listSnapshots, toBoxes } from "@/resources/media/service/media.service";
import type { Camera, ModelAssignment, Zone } from "@/lib/api/types";

type ApiCamera = Omit<Camera, "image" | "imageAt" | "boxes">;
interface ApiAssignment { id: string; frameIntervalMs: number; confOverrides: Record<string, number>; enabled: boolean; model: { code: string; version: string; defaultConf: number } }

const MODEL_NAMES: Record<string, string> = {
  "core-detect": "Person and vehicle detector", "farm-detect": "Animal detector", "ppe-classify": "Helmet and vest check", "brick-count": "Brick counter", "shelf-fill": "Shelf check",
};

/** GET /sites/:siteId/cameras, each with its newest picture */
export const listCameras = cache(async (siteId: string): Promise<Camera[]> => {
  const [cameras, snapshots] = await Promise.all([apiGet<ApiCamera[]>(`/sites/${siteId}/cameras`), listSnapshots(siteId)]);
  return cameras.map((c) => {
    const newest = snapshots.find((s) => s.cameraId === c.id);
    return {
      id: c.id, siteId: c.siteId, areaId: c.areaId, deviceId: c.deviceId, name: c.name, sourceKind: c.sourceKind, sourceRef: c.sourceRef, status: c.status,
      recordingMode: c.recordingMode, lastSeenAt: c.lastSeenAt, image: newest?.url ?? null, imageAt: newest?.capturedAt ?? null, boxes: toBoxes(newest?.detections),
    };
  });
});

export const getCamera = async (siteId: string, cameraId: string) => (await listCameras(siteId)).find((c) => c.id === cameraId) ?? null;

/** GET /sites/:siteId/cameras/:cameraId/zones. The backend lists zones per camera. */
export const listZones = cache(async (siteId: string, cameraId?: string): Promise<Zone[]> => {
  const ids = cameraId ? [cameraId] : (await listCameras(siteId)).map((c) => c.id);
  const lists = await Promise.all(ids.map((id) => apiGet<Zone[]>(`/sites/${siteId}/cameras/${id}/zones`)));
  return lists.flat().map(({ id, siteId, cameraId, name, kind, anchor, polygon, enabled, mutedUntil }) => ({ id, siteId, cameraId, name, kind, anchor, polygon, enabled, mutedUntil }));
});

/** GET /sites/:siteId/cameras/:cameraId/models */
export async function getModelAssignments(siteId: string, cameraId: string): Promise<ModelAssignment[]> {
  const rows = await apiOptional<ApiAssignment[]>(`/sites/${siteId}/cameras/${cameraId}/models`, []);
  return rows.map((a) => ({
    id: a.id, name: MODEL_NAMES[a.model.code] ?? a.model.code, version: a.model.version, intervalMs: a.frameIntervalMs, conf: a.confOverrides.default ?? a.model.defaultConf, enabled: a.enabled,
  }));
}
