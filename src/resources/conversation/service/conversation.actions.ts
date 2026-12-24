"use server";

import { save, to } from "@/lib/action";

/** clientMsgId: if the network drops and the message is sent twice, the backend keeps one. */
export const sendMessage = async (siteId: string, conversationId: string, body: string, clientMsgId: string) =>
  save("POST", to`/sites/${siteId}/conversations/${conversationId}/messages`, { body, clientMsgId });
export const markRead = async (siteId: string, conversationId: string, lastReadId: number) => save("POST", to`/sites/${siteId}/conversations/${conversationId}/read`, { lastReadId });
