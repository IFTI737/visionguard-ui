"use server";

import { attempt, number, optional, phone, save, text, to } from "@/lib/action";
import { api } from "@/lib/api-client";
import { isLive } from "@/lib/data-source";

// ---------------- the site ----------------

/** Creates the site, then moves it to the chosen plan (new sites start on Basic). */
export async function createSite(form: FormData) {
  if (!isLive) return { ok: true as const, href: "/sites/uttara-home" };
  return attempt(async () => {
    const { site } = await api<{ site: { id: string } }>("POST", "/onboarding", { name: text(form, "name"), kind: text(form, "kind"), address: optional(form, "address") });
    await api("POST", to`/sites/${site.id}/billing/plan`, { planCode: text(form, "plan") });
    return { href: `/sites/${site.id}` };
  });
}

export const updateSite = async (siteId: string, form: FormData) =>
  save("PATCH", to`/sites/${siteId}`, { name: text(form, "name"), address: text(form, "address"), sensitivity: number(form, "sensitivity"), shareTrainingData: form.get("shareTrainingData") === "on" });

export const deleteSite = async (siteId: string) => save("DELETE", to`/sites/${siteId}`, undefined, () => ({ href: "/sites" }), { href: "/sites" });
export const pauseSite = async (siteId: string, minutes: number) => save("POST", to`/sites/${siteId}/pause`, { minutes });
export const resumeSite = async (siteId: string) => save("POST", to`/sites/${siteId}/resume`);

// ---------------- areas ----------------

export const createArea = async (siteId: string, form: FormData) => save("POST", to`/sites/${siteId}/areas`, { name: text(form, "name") });
export const renameArea = async (siteId: string, areaId: string, form: FormData) => save("PATCH", to`/sites/${siteId}/areas/${areaId}`, { name: text(form, "name") });
export const deleteArea = async (siteId: string, areaId: string) => save("DELETE", to`/sites/${siteId}/areas/${areaId}`);

// ---------------- people ----------------

export const inviteMember = async (siteId: string, form: FormData) => {
  const areaIds = form.getAll("areaIds").map(String);
  const everywhere = areaIds.length === number(form, "areaCount");
  const href = `/sites/${siteId}/members`;
  return save<{ inviteToken?: string }>(
    "POST", to`/sites/${siteId}/members/invite`,
    { displayName: text(form, "displayName"), email: optional(form, "email"), phone: phone(form, "phone"), role: text(form, "role"), areaIds: everywhere ? undefined : areaIds },
    // The code is only returned while the backend runs in development; normally it is emailed.
    (r) => (r.inviteToken ? { href, reveal: { title: "Invitation ready", value: `/invite/accept?token=${r.inviteToken}`, note: "Development mode: no email was sent. Open this link while logged in as the person you invited." } } : { href }),
    { href },
  );
};

export const acceptInvite = async (form: FormData) =>
  save<{ siteId: string }>("POST", "/invites/accept", { token: text(form, "token") }, (r) => ({ href: `/sites/${r.siteId}` }), { href: "/sites/uttara-home" });

export const addContact = async (siteId: string, form: FormData) => save("POST", to`/sites/${siteId}/members/contacts`, { displayName: text(form, "displayName"), phone: phone(form, "phone") });
export const changeRole = async (siteId: string, memberId: string, form: FormData) => save("PATCH", to`/sites/${siteId}/members/${memberId}`, { role: text(form, "role") });
export const removeMember = async (siteId: string, memberId: string) => save("DELETE", to`/sites/${siteId}/members/${memberId}`);
export const saveCallList = async (siteId: string, memberIds: string[]) => save("PUT", to`/sites/${siteId}/members/call-list`, { memberIds });
export const transferOwnership = async (siteId: string, form: FormData) => save("POST", to`/sites/${siteId}/members/transfer-ownership`, { memberId: text(form, "memberId") }, () => ({ href: `/sites/${siteId}` }), { href: `/sites/${siteId}` });

export const saveNotifyPrefs = async (siteId: string, form: FormData) => {
  const [from, until] = text(form, "quiet").split("-");
  const channels = Object.fromEntries(["webpush", "telegram", "call"].map((name) => [name, { enabled: form.get(name) === "on" }]));
  return save("PATCH", to`/sites/${siteId}/members/me/notify-prefs`, { channels, ...(from && until ? { quiet: { from, to: until } } : {}) });
};
