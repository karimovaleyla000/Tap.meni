import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ItemForm } from "@/components/ItemForm";
import { BottomNav } from "@/components/BottomNav";
import { messages } from "@/lib/i18n";

export default async function NewItemPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { count } = await supabase
    .from("items")
    .select("*", { count: "exact", head: true })
    .eq("owner_id", user.id);

  const limitReached = (count ?? 0) >= 10;

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg pt-gutter-lg pb-28 flex flex-col gap-gutter-xl">
      <header className="flex items-center gap-gutter-md">
        <Link
          href="/dashboard"
          aria-label={messages.common.back}
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </Link>
        <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
          {messages.itemForm.newTitle}
        </h1>
      </header>

      <main>
        {limitReached ? (
          <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-md text-center">
            <p className="font-body text-body-lg text-light-error dark:text-dark-error">
              {messages.dashboard.limitReached}
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center min-h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-label-lg"
            >
              {messages.common.back}
            </Link>
          </div>
        ) : (
          <ItemForm />
        )}
      </main>

      <BottomNav />
    </div>
  );
}
