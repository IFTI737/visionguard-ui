"use server";

import { attempt, optional, save, text, to } from "@/lib/action";
import { api } from "@/lib/api-client";
import { isLive } from "@/lib/data-source";

type Polygon = [number, number][];

/** The recording mode is not part of "create" in the backend, so it is set right after. */
export async function createCamera(siteId: string, form: FormData) {
  if (!isLive) return { ok: true as const };
  return attempt(async () => {
    const [deviceId, deviceKind] = text(form, "device").split("|");
    const sourceKind = deviceKind === "browser" || deviceKind === "simulator" ? deviceKind : "rtsp";
    const camera = await api<{ id: string }>("POST", to`/sites/${siteId}/cameras`, {
      name: text(form, "name"), areaId: text(form, "areaId"), deviceId: deviceId || undefined, sourceKind, sourceRef: optional(form, "sourceRef"),
    });
    await api("PATCH", to`/sites/${siteId}/cameras/${camera.id}`, { recordingMode: text(form, "recordingMode") });
    return { href: `/sites/${siteId}/cameras/${camera.id}` };
  });
}

export const updateCamera = async (siteId: string, id: string, form: FormData) =>
  save("PATCH", to`/sites/${siteId}/cameras/${id}`, { name: text(form, "name"), areaId: text(form, "areaId"), recordingMode: text(form, "recordingMode") });

export const removeCamera = async (siteId: string, id: string) => save("DELETE", to`/sites/${siteId}/cameras/${id}`, undefined, () => ({ href: `/sites/${siteId}/cameras` }), { href: `/sites/${siteId}/cameras` });

export const takeSnapshot = async (siteId: string, id: string) => save("POST", to`/sites/${siteId}/cameras/${id}/snapshot`);

/** "quickstart" also creates the rules that fit this kind of zone. */
export const createZone = async (siteId: string, cameraId: string, zone: { name: string; kind: string; anchor: string; polygon: Polygon }) =>
  save("POST", to`/sites/${siteId}/cameras/${cameraId}/zones/quickstart`, zone);

export const updateZone = async (siteId: string, zoneId: string, zone: { name?: string; kind?: string; anchor?: string; polygon?: Polygon }) => save("PATCH", to`/sites/${siteId}/zones/${zoneId}`, zone);
export const deleteZone = async (siteId: string, zoneId: string) => save("DELETE", to`/sites/${siteId}/zones/${zoneId}`);
export const muteZone = async (siteId: string, zoneId: string, minutes: number) => save("POST", to`/sites/${siteId}/zones/${zoneId}/mute`, { minutes });
