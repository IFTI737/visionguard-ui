import type { Metadata } from "next";
import { getConversation, listMessages } from "@/lib/api";
import { RequirePermission } from "@/components/ui/Can";
import { ChatRoom } from "@/components/site/ChatRoom";

export const metadata: Metadata = { title: "Chat" };

export default async function ChatPage({ params }: PageProps<"/sites/[siteId]/chat">) {
  const { siteId } = await params;
  const conv = await getConversation(siteId);
  const msgs = conv ? await listMessages(conv.id) : [];
  return (
    <RequirePermission perm="chat.use" backHref={`/sites/${siteId}`}>
      <ChatRoom title={conv?.title ?? "Team chat"} initial={msgs.map((m) => ({ ...m, when: "" }))} />
    </RequirePermission>
  );
}
