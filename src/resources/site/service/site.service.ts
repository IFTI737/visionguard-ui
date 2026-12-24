import { cache } from "react";
import { apiFind, apiGet, apiOptional } from "@/lib/api-client";
import type { Permission, SiteRole } from "@/lib/permissions";
import type { Access, Area, Member, Site } from "@/lib/api/types";

interface ApiSite { id: string; name: string; kind: Site["kind"]; timezone: string; address: string | null; sensitivity: number; shareTrainingData: boolean; mode: Site["mode"]; pausedUntil: string | null; status: Site["status"]; createdAt: string }
interface ApiSiteReply { site: ApiSite; me: { memberId: string; role: SiteRole; permissions: Permission[]; areaIds: string[] | null } }
interface ApiArea { id: string; siteId: string; name: string; sortOrder: number }
interface ApiMember {
  id: string; siteId: string; userId: string | null; role: Member["role"]; status: Member["status"]; displayName: string; phone: string | null;
  permissions: Permission[]; allAreas: boolean; callPriority: number | null; joinedAt: string | null;
  notifyPrefs: { channels?: Record<string, { enabled: boolean }>; quiet?: { from: string; to: string } };
}

const loadSite = cache((siteId: string) => apiFind<ApiSiteReply>(`/sites/${siteId}`));

/** GET /sites/:siteId */
export async function getSite(siteId: string): Promise<Site | null> {
  const reply = await loadSite(siteId);
  if (!reply) return null;
  const { site, me } = reply;
  return {
    id: site.id, name: site.name, kind: site.kind, address: site.address ?? "", timezone: site.timezone, mode: site.mode, pausedUntil: site.pausedUntil,
    status: site.status, sensitivity: site.sensitivity, shareTrainingData: site.shareTrainingData, myRole: me.role, createdAt: site.createdAt,
  };
}

/** GET /me/sites gives names only; the rest comes from each site. */
export const getMySites = cache(async (): Promise<Site[]> => {
  const mine = await apiGet<{ id: string }[]>("/me/sites");
  return (await Promise.all(mine.map((s) => getSite(s.id)))).filter((s): s is Site => s !== null);
});

/** GET /sites/:siteId/members/me */
export const getAccess = cache(async (siteId: string): Promise<Access> => {
  const [me, areas] = await Promise.all([apiGet<ApiMember & { areaIds: string[] | null }>(`/sites/${siteId}/members/me`), listAreaRows(siteId)]);
  const channels = Object.entries(me.notifyPrefs?.channels ?? {});
  return {
    memberId: me.id, role: me.role as SiteRole, permissions: me.permissions,
    areas: me.areaIds && areas.filter((a) => me.areaIds!.includes(a.id)).map((a) => a.name),
    notify: { off: channels.filter(([, c]) => !c.enabled).map(([name]) => name), quiet: me.notifyPrefs?.quiet ?? null },
  };
});

const listAreaRows = cache((siteId: string) => apiGet<ApiArea[]>(`/sites/${siteId}/areas`));

/** GET /sites/:siteId/areas, with the number of cameras in each */
export async function listAreas(siteId: string): Promise<Area[]> {
  const [areas, cameras] = await Promise.all([listAreaRows(siteId), apiGet<{ areaId: string }[]>(`/sites/${siteId}/cameras`)]);
  return areas.map((a) => ({ id: a.id, siteId: a.siteId, name: a.name, sortOrder: a.sortOrder, cameraCount: cameras.filter((c) => c.areaId === a.id).length }));
}

const toMember = (m: ApiMember): Member => ({
  id: m.id, siteId: m.siteId, userId: m.userId, displayName: m.displayName, email: null, phone: m.phone, role: m.role, status: m.status,
  permissions: m.permissions, allAreas: m.allAreas, callPriority: m.callPriority, joinedAt: m.joinedAt,
});

/** GET /sites/:siteId/members (needs members.manage) */
export const listMembers = cache(async (siteId: string) => (await apiGet<ApiMember[]>(`/sites/${siteId}/members`)).filter((m) => m.status !== "removed").map(toMember));

/**
 * Turns a member id into a name for incidents, alerts and chat.
 * Guards and viewers may not read the member list, so they see "A team member" for other people.
 */
export const memberNames = cache(async (siteId: string) => {
  const [me, members] = await Promise.all([getAccess(siteId), apiOptional<ApiMember[]>(`/sites/${siteId}/members`, [])]);
  return (memberId: string | null) =>
    memberId === null ? null : memberId === me.memberId ? "You" : (members.find((m) => m.id === memberId)?.displayName ?? "A team member");
});
