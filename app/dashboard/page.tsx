import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { BottomNav } from "@/components/BottomNav";
import { ITEM_TYPE_META } from "@/lib/item-icons";
import { messages } from "@/lib/i18n";
import type { ItemType } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, consented_at")
    .eq("user_id", user.id)
    .single();

  if (!profile?.consented_at) {
    redirect("/welcome");
  }

  const { data: items } = await supabase
    .from("items")
    .select("id, name, type, is_active, is_lost, scan_count")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const itemList = items || [];

  // Oxunmamış mesaj sayını hesablamaq
  const unreadByItem = new Map<string, number>();
  if (itemList.length > 0) {
    const { data: convs } = await supabase
      .from("conversations")
      .select("id, item_id, messages(id, sender, read_at)")
      .in(
        "item_id",
        itemList.map((i) => i.id)
      );

    for (const c of convs || []) {
      const msgs = (c.messages || []) as Array<{
        sender: string;
        read_at: string | null;
      }>;
      const unread = msgs.filter(
        (m) => m.sender === "finder" && !m.read_at
      ).length;
      if (unread > 0) {
        unreadByItem.set(c.item_id, (unreadByItem.get(c.item_id) || 0) + unread);
      }
    }
  }

  const limitReached = itemList.length >= 10;

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg pt-gutter-lg pb-28 flex flex-col gap-gutter-xl">
      <header className="flex items-center justify-between gap-gutter-md">
        <Logo href="/dashboard" />
      </header>

      <main className="flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
              {messages.dashboard.greeting}, {profile.display_name}!
            </h1>
            <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
              Qeydiyyatda olan {itemList.length} əşyanız var.
            </p>
          </div>

          {limitReached ? (
            <div className="w-full rounded-md bg-light-lavender dark:bg-dark-lavender border border-light-border dark:border-dark-border px-gutter-lg py-gutter-md font-label text-label-sm text-light-ink dark:text-dark-ink">
              {messages.dashboard.limitReached}
            </div>
          ) : (
            <Link
              href="/dashboard/new"
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors duration-state-change shadow-[0_8px_24px_rgba(46,26,94,0.08)]"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                add_circle
              </span>
              <span>{messages.dashboard.addButton}</span>
            </Link>
          )}
        </section>

        {itemList.length === 0 ? (
          <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col items-center text-center gap-gutter-md">
            <div className="w-14 h-14 rounded-full bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                qr_code_2
              </span>
            </div>
            <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
              {messages.dashboard.emptyTitle}
            </h2>
            <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
              {messages.dashboard.emptySubtitle}
            </p>
          </section>
        ) : (
          <section aria-label="Əşyalarım" className="flex flex-col gap-gutter-md">
            {itemList.map((item) => {
              const meta = ITEM_TYPE_META[item.type as ItemType] || ITEM_TYPE_META.key;
              const unread = unreadByItem.get(item.id) || 0;
              const statusText = !item.is_active
                ? messages.dashboard.disabled
                : item.is_lost
                ? messages.dashboard.lostActive
                : messages.dashboard.active;

              return (
                <Link
                  key={item.id}
                  href={`/dashboard/items/${item.id}`}
                  className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border rounded-lg p-gutter-lg shadow-[0_8px_24px_rgba(46,26,94,0.08)] hover:border-orange-bright transition-colors duration-state-change flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div
                      className={`w-12 h-12 rounded-md bg-light-lavender dark:bg-dark-lavender flex items-center justify-center shrink-0 ${
                        item.is_active
                          ? "text-primary"
                          : "text-light-text-muted dark:text-dark-text-muted"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                        {meta.icon}
                      </span>
                    </div>
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <div className="flex items-center gap-gutter-sm flex-wrap">
                        <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink truncate">
                          {item.name}
                        </h2>
                        {unread > 0 && (
                          <span className="font-label text-label-sm bg-light-error dark:bg-dark-error text-on-primary dark:text-dark-on-error px-gutter-sm py-0.5 rounded-full shrink-0">
                            {unread} {messages.dashboard.newMessages}
                          </span>
                        )}
                        {!item.is_active && (
                          <span className="font-label text-label-sm bg-light-lavender dark:bg-dark-lavender text-light-text-muted dark:text-dark-text-muted px-gutter-sm py-0.5 rounded-full shrink-0">
                            {messages.dashboard.disabled}
                          </span>
                        )}
                      </div>
                      <p className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums">
                        {item.scan_count} {messages.dashboard.scans} • {statusText}
                      </p>
                    </div>
                  </div>
                  <span
                    className="material-symbols-outlined text-light-text-muted dark:text-dark-text-muted shrink-0"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </Link>
              );
            })}
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
