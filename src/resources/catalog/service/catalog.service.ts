import { cache } from "react";
import { connection } from "next/server";
import { ApiError, apiGet } from "@/lib/api-client";
import { getApiBaseUrl } from "@/lib/auth-server";
import type { Pack, Plan, RuleTemplate } from "@/lib/api/types";

export interface ApiPlan { code: Plan["code"]; name: string; priceMinor: number; maxCameras: number; maxMembers: number | null; packSlots: number; recordingDays: number }
interface ApiTemplate { code: string; name: string; description: string | null; kind: string }
interface ApiPack { code: string; name: string; description: string | null; isDefault: boolean; addonPriceMinor: number; templates: ApiTemplate[] }

export const toPlan = (p: ApiPlan): Plan => ({
  code: p.code, name: p.name, priceMinor: p.priceMinor, cameraLimit: p.maxCameras, memberLimit: p.maxMembers, packSlots: p.packSlots, retentionDays: p.recordingDays,
});

/** GET /catalog/plans. Public, the same for everybody and rarely changed, so one answer is kept for five minutes. */
export const getPlans = cache(async (): Promise<Plan[]> => {
  await connection(); // read when somebody visits, not while building, so a build never needs the backend
  const response = await fetch(`${getApiBaseUrl()}/catalog/plans`, { next: { revalidate: 300 } }).catch(() => null);
  if (!response?.ok) throw new ApiError(503, "Can't reach the VisionGuard server.");
  return ((await response.json()) as ApiPlan[]).map(toPlan);
});

/** GET /catalog/packs. Needs a login. */
export const getPacks = cache(async (): Promise<Pack[]> =>
  (await apiGet<ApiPack[]>("/catalog/packs")).map((p) => ({
    code: p.code, name: p.name, description: p.description ?? "", priceMinor: p.addonPriceMinor, isDefault: p.isDefault,
    // camera checks (offline, covered) are created with the camera, so people never pick them
    templates: p.templates.filter((t) => t.kind !== "device_health").map((t) => ({ code: t.code, name: t.name, description: t.description ?? "", packCode: p.code })),
  })),
);

export const getTemplates = async (): Promise<RuleTemplate[]> => (await getPacks()).flatMap((p) => p.templates);
