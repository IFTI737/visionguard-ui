import { apiGet } from "@/lib/api-client";
import { getAccess, memberNames } from "@/resources/site/service/site.service";
import type { Conversation, Message } from "@/lib/api/types";

interface ApiMessage { id: string; senderMemberId: string | null; body: string; createdAt: string }

/** GET /sites/:siteId/conversations. The first one is always the team chat. */
export async function getConversation(siteId: string): Promise<Conversation | null> {
  const [team] = await apiGet<{ id: string; kind: string; unread: number }[]>(`/sites/${siteId}/conversations`);
  return team ? { id: team.id, title: "Team chat", unread: team.unread } : null;
}

/** GET /sites/:siteId/conversations/:id/messages, oldest first */
export async function listMessages(siteId: string, conversationId: string): Promise<Message[]> {
  const [rows, me, name] = await Promise.all([apiGet<ApiMessage[]>(`/sites/${siteId}/conversations/${conversationId}/messages?limit=100`), getAccess(siteId), memberNames(siteId)]);
  return rows
    .map((m) => ({ id: m.id, author: name(m.senderMemberId) ?? "VisionGuard", authorRole: "", body: m.body, at: m.createdAt, mine: m.senderMemberId === me.memberId, system: m.senderMemberId === null }))
    .sort((a, b) => Number(a.id) - Number(b.id));
}
