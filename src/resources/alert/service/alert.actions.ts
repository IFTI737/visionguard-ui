"use server";

import { revalidatePath } from "next/cache";
import { attempt, number, optional, save, text, to } from "@/lib/action";
import { api, apiGet, ApiError } from "@/lib/api-client";
import { isLive } from "@/lib/data-source";

export const sendAlert = async (siteId: string, form: FormData) =>
  save("POST", to`/sites/${siteId}/alerts`, { title: text(form, "title"), severity: text(form, "severity"), body: optional(form, "body") });

export const sendTestAlert = async (siteId: string) => save("POST", to`/sites/${siteId}/alerts/test`);
export const acknowledgeAlert = async (siteId: string, id: string) => save("POST", to`/sites/${siteId}/alerts/${id}/acknowledge`);
export const cancelAlert = async (siteId: string, id: string) => save("POST", to`/sites/${siteId}/alerts/${id}/cancel`);

/** The button in a Telegram message or notification opens /ack/:token. No login needed. */
export const acknowledgeByLink = async (token: string) => save("POST", "/alerts/ack", { token });

const TELL_EVERYONE = { waitS: 0, channels: ["inapp", "webpush", "telegram"], audience: "all_members" };

export const createPolicy = async (siteId: string, form: FormData) =>
  save("POST", to`/sites/${siteId}/escalation-policies`, {
    name: text(form, "name"), minSeverity: text(form, "minSeverity"),
    steps: [TELL_EVERYONE, { waitS: number(form, "waitS"), channels: ["call"], audience: "call_list", callCount: 3 }],
  });

/** PUT replaces the whole policy, so the steps the form doesn't show are read first and sent back as they were. */
export async function updatePolicy(siteId: string, policyId: string, form: FormData) {
  if (!isLive) return { ok: true as const };
  return attempt(async () => {
    const policies = await apiGet<{ id: string; repeatCount: number; steps: Record<string, unknown>[] }[]>(to`/sites/${siteId}/escalation-policies`);
    const policy = policies.find((p) => p.id === policyId);
    if (!policy) throw new ApiError(404, "This policy was deleted. Reload the page.");
    const steps = policy.steps.map((s) => ({ waitS: s.waitS, channels: s.channels, audience: s.audience, role: s.role ?? undefined, callCount: s.callCount, ringTimeoutS: s.ringTimeoutS }));
    await api("PUT", to`/sites/${siteId}/escalation-policies/${policyId}`, { name: text(form, "name"), minSeverity: text(form, "minSeverity"), repeatCount: policy.repeatCount, steps });
    revalidatePath("/", "layout");
  });
}

export const deletePolicy = async (siteId: string, id: string) => save("DELETE", to`/sites/${siteId}/escalation-policies/${id}`);
