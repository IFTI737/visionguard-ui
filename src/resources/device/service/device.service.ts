import { apiGet } from "@/lib/api-client";
import { listCameras } from "@/resources/camera/service/camera.service";
import type { Device } from "@/lib/api/types";

/** GET /sites/:siteId/devices (needs cameras.manage) */
export async function listDevices(siteId: string): Promise<Device[]> {
  const [rows, cameras] = await Promise.all([apiGet<Omit<Device, "cameraCount">[]>(`/sites/${siteId}/devices`), listCameras(siteId)]);
  return rows.map((d) => ({
    id: d.id, siteId: d.siteId, name: d.name, kind: d.kind, status: d.status, lastSeenAt: d.lastSeenAt, lastIp: d.lastIp, swVersion: d.swVersion,
    cameraCount: cameras.filter((c) => c.deviceId === d.id).length,
  }));
}
