"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sendMessageSchema } from "@/lib/validation/schemas";
import { notifySupport } from "@/lib/email/notifications";

export async function getOwnerConversation(conversationId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: conv } = await supabase
    .from("conversations")
    .select("id, item_id, finder_name, status, created_at")
    .eq("id", conversationId)
    .single();

  if (!conv) {
    return null;
  }

  const { data: item } = await supabase
    .from("items")
    .select("id, name, owner_id")
    .eq("id", conv.item_id)
    .eq("owner_id", user.id)
    .single();

  if (!item) {
    return null;
  }

  // Oxunmamış tapan mesajlarını oxunmuş kimi işarələ
  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conv.id)
    .eq("sender", "finder")
    .is("read_at", null);

  const { data: messages } = await supabase
    .from("messages")
    .select("id, conversation_id, sender, body, latitude, longitude, read_at, created_at")
    .eq("conversation_id", conv.id)
    .order("created_at", { ascending: true });

  return {
    conversation: conv,
    item,
    messages: messages || [],
  };
}

export async function sendOwnerReply(conversationId: string, body: string) {
  const parsed = sendMessageSchema.safeParse({ body });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Mesaj yazın" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { data: profile } = await supabase.from("profiles").select("deletion_requested_at").eq("user_id", user.id).single();
  if (!profile || profile.deletion_requested_at) return { error: "Bu yazışma bağlanıb" };

  const { data: conv } = await supabase
    .from("conversations")
    .select("id, status, item_id, items!inner(owner_id)")
    .eq("id", conversationId)
    .single();

  if (!conv) {
    return { error: "Bu yazışma mövcud deyil" };
  }

  if (conv.status !== "open") {
    return { error: "Bu yazışma bağlanıb" };
  }

  const { error } = await supabase.from("messages").insert({
    conversation_id: conv.id,
    sender: "owner",
    body: parsed.data.body,
  });

  if (error) {
    return { error: "Mesaj göndərilmədi" };
  }

  revalidatePath(`/dashboard/chats/${conversationId}`);
  return { success: true };
}

export async function setConversationStatus(
  conversationId: string,
  nextStatus: "open" | "closed"
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { data: conv } = await supabase
    .from("conversations")
    .select("id, status, item_id")
    .eq("id", conversationId)
    .single();

  if (!conv) {
    return { error: "Bu yazışma mövcud deyil" };
  }

  if (conv.status === "reported") {
    return { error: "Şikayət edilmiş yazışma yenidən açıla bilməz" };
  }

  const { error } = await supabase
    .from("conversations")
    .update({ status: nextStatus })
    .eq("id", conversationId);

  if (error) {
    return { error: "Status dəyişdirilmədi" };
  }

  revalidatePath(`/dashboard/chats/${conversationId}`);
  revalidatePath(`/dashboard/items/${conv.item_id}`);
  return { success: true };
}

export async function deleteConversation(conversationId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { data: conv } = await supabase
    .from("conversations")
    .select("id, item_id")
    .eq("id", conversationId)
    .single();

  if (!conv) {
    return { error: "Bu yazışma mövcud deyil" };
  }

  const { error } = await supabase
    .from("conversations")
    .delete()
    .eq("id", conversationId);

  if (error) {
    return { error: "Yazışma silinmədi" };
  }

  revalidatePath(`/dashboard/items/${conv.item_id}`);
  redirect(`/dashboard/items/${conv.item_id}`);
}

export async function reportConversation(
  conversationId: string,
  reason: "spam" | "abuse" | "fraud" | "other",
  note?: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { data: conv } = await supabase
    .from("conversations")
    .select("id, item_id")
    .eq("id", conversationId)
    .single();

  if (!conv) {
    return { error: "Bu yazışma mövcud deyil" };
  }

  const cleanNote = note?.trim().slice(0, 300) || null;
  const { error: reportError } = await supabase.from("reports").insert({
    conversation_id: conv.id,
    reason,
    note: cleanNote,
  });

  if (reportError) {
    return { error: "Şikayət göndərilmədi" };
  }

  const { error: statusError } = await supabase
    .from("conversations")
    .update({ status: "reported" })
    .eq("id", conv.id);

  if (statusError) return { error: "Şikayət qeydə alındı, amma yazışma bağlanmadı. Yenidən cəhd edin." };
  await notifySupport(conv.id, reason, cleanNote);

  revalidatePath(`/dashboard/chats/${conversationId}`);
  revalidatePath(`/dashboard/items/${conv.item_id}`);
  return { success: true };
}
