"use server";

import crypto from "crypto";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { generateRandomCode, isValidImageMagicBytes } from "@/lib/security";
import { itemSchema, lostModeSchema } from "@/lib/validation/schemas";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

async function uploadPhotoIfPresent(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  file: File | null
): Promise<{ path?: string | null; error?: string }> {
  if (!file || file.size === 0) {
    return { path: undefined };
  }

  if (file.size > MAX_PHOTO_BYTES) {
    return { error: "JPG, PNG və ya WebP, maksimum 5 MB" };
  }

  const arrayBuffer = await file.arrayBuffer();
  let buffer = Buffer.from(arrayBuffer);
  const detectedMime = isValidImageMagicBytes(buffer);
  if (!detectedMime) {
    return { error: "JPG, PNG və ya WebP, maksimum 5 MB" };
  }

  // Re-encode on the server as well: client-side processing can be bypassed.
  try {
    const image = sharp(buffer, { limitInputPixels: 40_000_000 }).rotate();
    buffer = await (detectedMime === "image/png" ? image.png() : detectedMime === "image/webp" ? image.webp() : image.jpeg()).toBuffer();
  } catch {
    return { error: "Şəkil faylı düzgün deyil" };
  }

  const ext =
    detectedMime === "image/png"
      ? "png"
      : detectedMime === "image/webp"
      ? "webp"
      : "jpg";
  const filePath = `${userId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await createAdminClient().storage
    .from("item-photos")
    .upload(filePath, buffer, {
      contentType: detectedMime,
      upsert: false,
    });

  if (uploadError) {
    return { error: "Şəkil yüklənə bilmədi. Yenidən cəhd edin." };
  }

  return { path: filePath };
}

function parseItemFormData(formData: FormData) {
  return itemSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    note: formData.get("note") || null,
    phone: formData.get("phone") || null,
    showCall: formData.get("showCall") === "true",
    showWhatsapp: formData.get("showWhatsapp") === "true",
    breed: formData.get("breed") || null,
    color: formData.get("color") || null,
    ageText: formData.get("ageText") || null,
    temperament: formData.get("temperament") || null,
  });
}

export async function createItem(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const parsed = parseItemFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Məlumatlar düzgün deyil" };
  }

  const { count } = await supabase
    .from("items")
    .select("*", { count: "exact", head: true })
    .eq("owner_id", user.id);

  if ((count ?? 0) >= 10) {
    return { error: "Maksimum 10 əşya əlavə edə bilərsiniz" };
  }

  const file = formData.get("photo") as File | null;
  const uploadResult = await uploadPhotoIfPresent(supabase, user.id, file);
  if (uploadResult.error) {
    return { error: uploadResult.error };
  }

  const isPet = parsed.data.type === "pet";
  const cleanPhone = parsed.data.phone
    ? parsed.data.phone.replace(/\s+/g, "")
    : null;

  const { data: inserted, error } = await supabase
    .from("items")
    .insert({
      owner_id: user.id,
      code: generateRandomCode(12),
      name: parsed.data.name,
      type: parsed.data.type,
      note: parsed.data.note || null,
      photo_path: uploadResult.path ?? null,
      phone: cleanPhone || null,
      show_call: parsed.data.showCall,
      show_whatsapp: parsed.data.showWhatsapp,
      breed: isPet ? parsed.data.breed || null : null,
      color: isPet ? parsed.data.color || null : null,
      age_text: isPet ? parsed.data.ageText || null : null,
      temperament: isPet ? parsed.data.temperament || null : null,
    })
    .select("id")
    .single();

  if (error) {
    if (uploadResult.path) await createAdminClient().storage.from("item-photos").remove([uploadResult.path]);
    if (error.message.includes("MAX_ITEMS_REACHED")) {
      return { error: "Maksimum 10 əşya əlavə edə bilərsiniz" };
    }
    return { error: "Əşya əlavə edilmədi. Yenidən cəhd edin." };
  }

  revalidatePath("/dashboard");
  return { id: inserted.id };
}

export async function updateItem(itemId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { data: existing } = await supabase
    .from("items")
    .select("id, owner_id, photo_path")
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .single();

  if (!existing) {
    return { error: "Əşya tapılmadı" };
  }

  const parsed = parseItemFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Məlumatlar düzgün deyil" };
  }

  const removePhoto = formData.get("removePhoto") === "true";
  const file = formData.get("photo") as File | null;
  const uploadResult = await uploadPhotoIfPresent(supabase, user.id, file);
  if (uploadResult.error) {
    return { error: uploadResult.error };
  }
  const nextPhotoPath = uploadResult.path ?? (removePhoto ? null : existing.photo_path);

  const isPet = parsed.data.type === "pet";
  const cleanPhone = parsed.data.phone
    ? parsed.data.phone.replace(/\s+/g, "")
    : null;

  const { error } = await supabase
    .from("items")
    .update({
      name: parsed.data.name,
      type: parsed.data.type,
      note: parsed.data.note || null,
      photo_path: nextPhotoPath,
      phone: cleanPhone || null,
      show_call: parsed.data.showCall,
      show_whatsapp: parsed.data.showWhatsapp,
      breed: isPet ? parsed.data.breed || null : null,
      color: isPet ? parsed.data.color || null : null,
      age_text: isPet ? parsed.data.ageText || null : null,
      temperament: isPet ? parsed.data.temperament || null : null,
    })
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) {
    if (uploadResult.path) await createAdminClient().storage.from("item-photos").remove([uploadResult.path]);
    return { error: "Dəyişikliklər saxlanılmadı" };
  }

  if (existing.photo_path && existing.photo_path !== nextPhotoPath) {
    await createAdminClient().storage.from("item-photos").remove([existing.photo_path]);
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/items/${itemId}`);
  return { success: true };
}

export async function deleteItem(itemId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { data: existing } = await supabase
    .from("items")
    .select("id, photo_path")
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .single();

  if (!existing) {
    return { error: "Əşya tapılmadı" };
  }

  const { error } = await supabase
    .from("items")
    .delete()
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) {
    return { error: "Əşya silinmədi" };
  }

  if (existing.photo_path) {
    await createAdminClient().storage.from("item-photos").remove([existing.photo_path]);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function setItemActive(itemId: string, isActive: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { error } = await supabase
    .from("items")
    .update({ is_active: isActive })
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) {
    return { error: "Status dəyişdirilmədi" };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/items/${itemId}`);
  return { success: true };
}

export async function regenerateCode(itemId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const newCode = generateRandomCode(12);
  const { data: updated, error } = await createAdminClient()
    .from("items")
    .update({ code: newCode })
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .select("id").maybeSingle();

  if (error || !updated) {
    return { error: "Yeni QR yaradıla bilmədi" };
  }

  revalidatePath(`/dashboard/items/${itemId}`);
  return { code: newCode };
}

export async function setLostMode(
  itemId: string,
  input: {
    isLost: boolean;
    lostDate?: string | null;
    lostMessage?: string | null;
    rewardNote?: string | null;
  }
) {
  const parsed = lostModeSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Məlumatlar düzgün deyil" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { error } = await supabase
    .from("items")
    .update({
      is_lost: parsed.data.isLost,
      lost_date: parsed.data.isLost ? parsed.data.lostDate || null : null,
      lost_message: parsed.data.isLost ? parsed.data.lostMessage || null : null,
      reward_note: parsed.data.isLost ? parsed.data.rewardNote || null : null,
    })
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) {
    return { error: "İtirilib rejimi yenilənmədi" };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/items/${itemId}`);
  return { success: true };
}
