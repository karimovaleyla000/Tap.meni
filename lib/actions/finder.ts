"use server";

import { cookies } from "next/headers";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { generateChatToken, hashToken } from "@/lib/security";
import { sendMessageSchema, startConversationSchema } from "@/lib/validation/schemas";
import type { ItemType } from "@/lib/types";
import { notifyOwner } from "@/lib/email/notifications";

export interface PublicFinderItem {
  id: string;
  code: string;
  name: string;
  type: ItemType;
  note: string | null;
  photoUrl: string | null;
  ownerDisplayName: string;
  callPhone: string | null;
  whatsappPhone: string | null;
  breed: string | null;
  color: string | null;
  ageText: string | null;
  temperament: string | null;
  isActive: boolean;
  isLost: boolean;
  lostDate: string | null;
  lostMessage: string | null;
  rewardNote: string | null;
}

export async function getPublicItemByCode(
  code: string
): Promise<PublicFinderItem | null> {
  if (!isSupabaseConfigured() || !code || code.length < 10) {
    return null;
  }

  try {
    const admin = createAdminClient();
    const { data: item, error } = await admin
      .from("items")
      .select(
        "id, owner_id, code, name, type, note, photo_path, phone, show_call, show_whatsapp, breed, color, age_text, temperament, is_active, is_lost, lost_date, lost_message, reward_note"
      )
      .eq("code", code)
      .single();

    if (error || !item) {
      return null;
    }

    const { data: profile } = await admin
      .from("profiles")
      .select("display_name, deletion_requested_at")
      .eq("user_id", item.owner_id)
      .single();

    if (profile?.deletion_requested_at) {
      return {
        id: item.id,
        code: item.code,
        name: item.name,
        type: item.type as ItemType,
        note: null,
        photoUrl: null,
        ownerDisplayName: profile.display_name || "Sahib",
        callPhone: null,
        whatsappPhone: null,
        breed: null,
        color: null,
        ageText: null,
        temperament: null,
        isActive: false,
        isLost: false,
        lostDate: null,
        lostMessage: null,
        rewardNote: null,
      };
    }

    let photoUrl: string | null = null;
    if (item.is_active && item.photo_path) {
      const { data: signed } = await admin.storage
        .from("item-photos")
        .createSignedUrl(item.photo_path, 3600);
      photoUrl = signed?.signedUrl || null;
    }

    const isPet = item.type === "pet";

    // Bağlı nömrə heç vaxt tapan səhifəsinə göndərilmir
    const callPhone = item.is_active && item.show_call && item.phone ? item.phone : null;
    const whatsappPhone =
      item.is_active && item.show_whatsapp && item.phone
        ? item.phone.replace(/^\+/, "")
        : null;

    return {
      id: item.id,
      code: item.code,
      name: item.name,
      type: item.type as ItemType,
      note: item.is_active ? item.note : null,
      photoUrl,
      ownerDisplayName: profile?.display_name || "Sahib",
      callPhone,
      whatsappPhone,
      breed: item.is_active && isPet ? item.breed : null,
      color: item.is_active && isPet ? item.color : null,
      ageText: item.is_active && isPet ? item.age_text : null,
      temperament: item.is_active && isPet ? item.temperament : null,
      isActive: item.is_active,
      isLost: item.is_active ? item.is_lost : false,
      lostDate: item.is_active && item.is_lost ? item.lost_date : null,
      lostMessage: item.is_active && item.is_lost ? item.lost_message : null,
      rewardNote: item.is_active && item.is_lost ? item.reward_note : null,
    };
  } catch {
    return null;
  }
}

export async function recordScan(code: string) {
  if (!isSupabaseConfigured() || !code || code.length < 10) {
    return;
  }

  try {
    const cookieStore = await cookies();
    const scanCookieName = `tm_scan_${code.slice(0, 12)}`;
    if (cookieStore.get(scanCookieName)) {
      return;
    }

    const admin = createAdminClient();
    const { data: item } = await admin
      .from("items")
      .select("id, owner_id, is_active, scan_count")
      .eq("code", code)
      .single();

    if (!item || !item.is_active) {
      return;
    }

    // Sahibin öz açılışı sayılmır
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user && user.id === item.owner_id) {
      return;
    }

    await admin
      .from("items")
      .update({ scan_count: (item.scan_count || 0) + 1 })
      .eq("id", item.id);

    cookieStore.set(scanCookieName, "1", {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 30 * 60, // 30 dəqiqə
      path: `/t/${code}`,
    });
  } catch {
    // Skan sayılması səhifəni bloklamamalıdır
  }
}

export async function startConversation(input: {
  code: string;
  finderName?: string | null;
  body: string;
  latitude?: number | null;
  longitude?: number | null;
  website?: string;
}) {
  if (input.website && input.website.length > 0) {
    return { error: "Bir az sonra yenidən cəhd edin" };
  }

  const parsed = startConversationSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Mesaj yazın" };
  }

  const admin = createAdminClient();
  const { data: item } = await admin
    .from("items")
    .select("id, is_active, owner_id")
    .eq("code", parsed.data.code)
    .single();

  if (!item || !item.is_active) {
    return { error: "Bu etiket aktiv deyil" };
  }

  const { data: owner } = await admin.from("profiles").select("deletion_requested_at").eq("user_id", item.owner_id).single();
  if (!owner || owner.deletion_requested_at) return { error: "Bu etiket aktiv deyil" };

  // Etiket üçün saatda maksimum 5 yeni yazışma
  const { data: allowed } = await admin.rpc("consume_request_limit", { p_key: `start:${item.id}`, p_max: 5, p_window_seconds: 3600 });
  if (!allowed) {
    return { error: "Bir az sonra yenidən cəhd edin" };
  }

  const token = generateChatToken();
  const tokenHash = hashToken(token);

  const { data: conv, error: convError } = await admin
    .from("conversations")
    .insert({
      item_id: item.id,
      token_hash: tokenHash,
      finder_name: parsed.data.finderName || null,
      status: "open",
    })
    .select("id")
    .single();

  if (convError || !conv) {
    return { error: "Yazışma yaradılmadı. Yenidən cəhd edin." };
  }

  const { error: msgError } = await admin.from("messages").insert({
    conversation_id: conv.id,
    sender: "finder",
    body: parsed.data.body,
    latitude: parsed.data.latitude ?? null,
    longitude: parsed.data.longitude ?? null,
  });

  if (msgError) {
    await admin.from("conversations").delete().eq("id", conv.id);
    return { error: "Mesaj göndərilmədi. Yenidən cəhd edin." };
  }

  await notifyOwner(conv.id, item.owner_id);

  const cookieStore = await cookies();
  cookieStore.set(`tm_chat_${parsed.data.code}`, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });

  return { token };
}

export async function getFinderConversation(token: string) {
  if (!isSupabaseConfigured() || !token) {
    return null;
  }

  try {
    const admin = createAdminClient();
    const tokenHash = hashToken(token);

    const { data: conv } = await admin
      .from("conversations")
      .select("id, item_id, finder_name, status, created_at")
      .eq("token_hash", tokenHash)
      .single();

    if (!conv) {
      return null;
    }

    const { data: item } = await admin
      .from("items")
      .select("id, name, type, owner_id")
      .eq("id", conv.item_id)
      .single();

    if (!item) {
      return null;
    }

    const { data: profile } = await admin
      .from("profiles")
      .select("display_name, deletion_requested_at")
      .eq("user_id", item.owner_id)
      .single();

    const { data: messages } = await admin
      .from("messages")
      .select("id, conversation_id, sender, body, latitude, longitude, read_at, created_at")
      .eq("conversation_id", conv.id)
      .order("created_at", { ascending: true });

    return {
      conversation: { ...conv, status: !profile || profile.deletion_requested_at ? "closed" : conv.status },
      itemName: item.name,
      ownerName: profile?.display_name || "Sahib",
      messages: messages || [],
    };
  } catch {
    return null;
  }
}

export async function sendFinderMessage(
  token: string,
  input: {
    body: string;
    latitude?: number | null;
    longitude?: number | null;
  }
) {
  const parsed = sendMessageSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Mesaj yazın" };
  }

  const admin = createAdminClient();
  const tokenHash = hashToken(token);

  const { data: conv } = await admin
    .from("conversations")
    .select("id, status, item_id")
    .eq("token_hash", tokenHash)
    .single();

  if (!conv) {
    return { error: "Bu yazışma mövcud deyil" };
  }

  if (conv.status !== "open") {
    return { error: "Bu yazışma bağlanıb" };
  }

  const { data: item } = await admin.from("items").select("owner_id").eq("id", conv.item_id).single();
  const { data: owner } = item ? await admin.from("profiles").select("deletion_requested_at").eq("user_id", item.owner_id).single() : { data: null };
  if (!owner || owner.deletion_requested_at) return { error: "Bu yazışma bağlanıb" };

  // Çatda saatda maksimum 20 tapan mesajı
  const { data: allowed } = await admin.rpc("consume_request_limit", { p_key: `finder_msg:${conv.id}`, p_max: 20, p_window_seconds: 3600 });
  if (!allowed) {
    return { error: "Bir az sonra yenidən cəhd edin" };
  }

  const { error } = await admin.from("messages").insert({
    conversation_id: conv.id,
    sender: "finder",
    body: parsed.data.body,
    latitude: parsed.data.latitude ?? null,
    longitude: parsed.data.longitude ?? null,
  });

  if (error) {
    return { error: "Mesaj göndərilmədi" };
  }

  if (item) await notifyOwner(conv.id, item.owner_id);

  return { success: true };
}
