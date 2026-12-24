import type { Metadata } from "next";
import { getConversation, listMessages } from "@/lib/api";
import { dateTime } from "@/lib/format";
import { ChatRoom } from "@/components/site/ChatRoom";
import { RequirePermission } from "@/components/ui/Can";
import { EmptyState, Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Chat" };

export default async function ChatPage({ params }: PageProps<"/sites/[siteId]/chat">) {
  const { siteId } = await params;
  const conversation = await getConversation(siteId);
  const messages = conversation ? await listMessages(siteId, conversation.id) : [];
  return (
    <RequirePermission perm="chat.use" backHref={`/sites/${siteId}`}>
      {conversation ? <ChatRoom siteId={siteId} conversationId={conversation.id} title={conversation.title} unread={conversation.unread} messages={messages.map((m) => ({ ...m, when: dateTime(m.at) }))} />
        : <Panel flush><EmptyState title="No chat on this site" body="The team chat is made together with the site. Ask support if it is missing." /></Panel>}
    </RequirePermission>
  );
}
