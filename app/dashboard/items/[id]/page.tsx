import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ItemDetailClient } from "@/components/ItemDetailClient";
import { BottomNav } from "@/components/BottomNav";
import { messages } from "@/lib/i18n";
import type { Item } from "@/lib/types";

export default async function ItemDetailPage({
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

  const { data: item } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();

  if (!item) {
    notFound();
  }

  let photoUrl: string | null = null;
  if (item.photo_path) {
    const { data: signed } = await supabase.storage
      .from("item-photos")
      .createSignedUrl(item.photo_path, 3600);
    photoUrl = signed?.signedUrl || null;
  }

  const { data: convs } = await supabase
    .from("conversations")
    .select("id, finder_name, status, updated_at, messages(body, sender, read_at, created_at)")
    .eq("item_id", item.id)
    .order("updated_at", { ascending: false });

  const conversationPreviews = (convs || []).map((c) => {
    const msgs = (c.messages || []) as Array<{
      body: string;
      sender: string;
      read_at: string | null;
      created_at: string;
    }>;
    const sorted = [...msgs].sort((a, b) =>
      a.created_at.localeCompare(b.created_at)
    );
    const last = sorted[sorted.length - 1];
    const unreadCount = msgs.filter(
      (m) => m.sender === "finder" && !m.read_at
    ).length;

    return {
      id: c.id,
      finder_name: c.finder_name,
      status: c.status,
      updated_at: c.updated_at,
      lastMessage: last?.body || "",
      unreadCount,
    };
  });

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg pt-gutter-lg pb-28 flex flex-col gap-gutter-xl">
      <header className="flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <Link
            href="/dashboard"
            aria-label={messages.common.back}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              arrow_back
            </span>
          </Link>
          <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink truncate">
            {item.name}
          </h1>
        </div>
        <span className="font-label text-label-sm bg-light-lavender dark:bg-dark-lavender text-light-ink dark:text-dark-ink px-gutter-md py-gutter-xs rounded-full tabular-nums shrink-0">
          {item.scan_count} {messages.dashboard.scans}
        </span>
      </header>

      <main>
        <ItemDetailClient
          item={item as Item}
          photoUrl={photoUrl}
          conversations={conversationPreviews}
        />
      </main>

      <BottomNav />
    </div>
  );
}
