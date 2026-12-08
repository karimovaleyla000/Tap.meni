"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { onboardingSchema, profileUpdateSchema } from "@/lib/validation/schemas";

export async function completeOnboarding(input: {
  displayName: string;
  consented: boolean;
}) {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Məlumatlar düzgün deyil" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.from("profiles").upsert(
    {
      user_id: user.id,
      display_name: parsed.data.displayName,
      consented_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) {
    return { error: "Profil yadda saxlanılmadı. Yenidən cəhd edin." };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function updateProfile(input: { displayName: string }) {
  const parsed = profileUpdateSchema.safeParse(input);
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
    .from("profiles")
    .update({ display_name: parsed.data.displayName })
    .eq("user_id", user.id);

  if (error) {
    return { error: "Ad yenilənmədi" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/account");
  return { success: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function updateEmailNotifications(enabled: boolean) {
  if (typeof enabled !== "boolean") return { error: "Məlumat düzgün deyil" };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Giriş tələb olunur" };
  const { error } = await supabase.from("profiles").update({ email_notifications: enabled }).eq("user_id", user.id);
  if (error) return { error: "Bildiriş ayarı saxlanılmadı" };
  revalidatePath("/dashboard/account");
  return { success: true };
}

export async function requestAccountDeletion() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ deletion_requested_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("deletion_requested_at", null);

  if (error) {
    return { error: "Əməliyyat yerinə yetirilmədi" };
  }

  revalidatePath("/dashboard/account");
  return { success: true };
}

export async function restoreAccount() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Giriş tələb olunur" };
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({ deletion_requested_at: null })
    .eq("user_id", user.id)
    .gt("deletion_requested_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
    .select("user_id").maybeSingle();

  if (error || !data) {
    return { error: "Hesab bərpa edilmədi" };
  }

  revalidatePath("/dashboard/account");
  return { success: true };
}
