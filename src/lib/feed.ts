import type { Camera } from "@/lib/api/types";
import { isLive } from "@/lib/data-source";
import { ago, clock } from "@/lib/format";

/**
 * How to show one camera. The backend has the newest picture of each camera, not live video yet,
 * so it says how old the picture is instead of claiming LIVE.
 */
export function feed(camera: Camera) {
  const blocked = camera.status === "tampered";
  const online = camera.status === "online";
  return {
    src: camera.image, alt: `Newest picture from ${camera.name}`, name: camera.name, sourceRef: camera.sourceRef, boxes: camera.boxes,
    live: online && !isLive,
    label: blocked ? "BLOCKED" : online && isLive ? (camera.imageAt ? ago(camera.imageAt).toUpperCase() : "ONLINE") : undefined,
    time: online && camera.imageAt ? clock(camera.imageAt) : undefined,
  };
}

/** One sentence about a camera that has a problem. */
export function cameraProblem(camera: Camera) {
  if (camera.status === "tampered") return "The picture is dark. Something may be covering the lens.";
  if (camera.status === "no_signal") return "The box is on, but this camera sends no picture.";
  if (camera.status === "pending") return "Waiting for its first picture.";
  if (camera.status === "disabled") return "Switched off by your team.";
  return `Last seen ${ago(camera.lastSeenAt).toLowerCase()}. Check its power and cable.`;
}
