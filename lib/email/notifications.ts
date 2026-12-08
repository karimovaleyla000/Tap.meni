import "server-only";
import { createAdminClient } from "@/lib/supabase/server";

// Notification failures never prevent a message from being saved.
export async function notifyOwner(conversationId: string, ownerId: string) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.NEXT_PUBLIC_SITE_URL) return;
  try {
    const admin = createAdminClient();
    const { data: profile } = await admin.from("profiles").select("email_notifications, deletion_requested_at").eq("user_id", ownerId).single();
    if (!profile?.email_notifications || profile.deletion_requested_at) return;
    const threshold = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: claim } = await admin.from("conversations").update({ last_notified_at: new Date().toISOString() }).eq("id", conversationId).or(`last_notified_at.is.null,last_notified_at.lt.${threshold}`).select("id").maybeSingle();
    if (!claim) return;
    const { data: user } = await admin.auth.admin.getUserById(ownerId);
    if (!user.user?.email) return;
    const site = new URL(process.env.NEXT_PUBLIC_SITE_URL);
    const link = new URL(`/dashboard/chats/${conversationId}`, site).href;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [user.user.email], subject: "Tap Məni: yeni mesajınız var", text: `Əşyanızla bağlı yeni mesajınız var. Yazışmaya baxın: ${link}` }),
    });
    if (!response.ok) console.error("Bildiriş xidməti xəta qaytardı", response.status);
  } catch (error) { console.error("Bildiriş göndərilmədi", error); }
}

export async function notifySupport(conversationId: string, reason: string, note: string | null) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.SUPPORT_EMAIL) return;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [process.env.SUPPORT_EMAIL], subject: "Tap Məni: yazışma şikayəti", text: `Yazışma: ${conversationId}\nSəbəb: ${reason}\nQeyd: ${note || "Yoxdur"}` }),
    });
    if (!response.ok) console.error("Şikayət bildirişi göndərilmədi", response.status);
  } catch (error) { console.error("Şikayət bildirişi göndərilmədi", error); }
}
