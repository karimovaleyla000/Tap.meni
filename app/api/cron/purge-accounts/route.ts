import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = request.headers.get("authorization") || "";
  const expected = secret ? `Bearer ${secret}` : "";
  if (!expected || Buffer.byteLength(supplied) !== Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const admin = createAdminClient();
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data: profiles, error } = await admin.from("profiles").select("user_id").lte("deletion_requested_at", cutoff).limit(100);
    if (error) throw error;
    let deleted = 0;
    let failed = 0;
    for (const profile of profiles || []) {
      try {
        // Photos are stored directly in the owner's folder. Remove all, including orphans.
        while (true) {
          const { data: files, error: listError } = await admin.storage.from("item-photos").list(profile.user_id, { limit: 100 });
          if (listError) throw listError;
          if (!files?.length) break;
          const { error: removeError } = await admin.storage.from("item-photos").remove(files.map((file) => `${profile.user_id}/${file.name}`));
          if (removeError) throw removeError;
        }
        const { error: deleteError } = await admin.auth.admin.deleteUser(profile.user_id);
        if (deleteError) throw deleteError;
        deleted++;
      } catch (error) { failed++; console.error("Hesab silinmədi", error); }
    }
    return NextResponse.json({ deleted, failed }, { status: failed ? 500 : 200 });
  } catch (error) { console.error("Hesabların silinməsi alınmadı", error); return NextResponse.json({ error: "Purge failed" }, { status: 500 }); }
}
