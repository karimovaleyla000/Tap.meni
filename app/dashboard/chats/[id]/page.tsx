import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOwnerConversation } from "@/lib/actions/chats";
import { OwnerChatClient } from "@/components/OwnerChatClient";
import type { Message } from "@/lib/types";

export default async function OwnerChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const data = await getOwnerConversation(id);
  if (!data) {
    notFound();
  }

  return (
    <OwnerChatClient
      conversationId={data.conversation.id}
      itemId={data.item.id}
      itemName={data.item.name}
      finderName={data.conversation.finder_name}
      initialStatus={data.conversation.status}
      initialMessages={data.messages as Message[]}
    />
  );
}
