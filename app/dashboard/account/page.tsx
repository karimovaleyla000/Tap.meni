import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AccountClient } from "@/components/AccountClient";
import { BottomNav } from "@/components/BottomNav";
import { messages } from "@/lib/i18n";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, consented_at, deletion_requested_at, email_notifications")
    .eq("user_id", user.id)
    .single();

  if (!profile?.consented_at) {
    redirect("/welcome");
  }

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg pt-gutter-lg pb-28 flex flex-col gap-gutter-xl">
      <header className="flex items-center justify-between">
        <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
          {messages.account.title}
        </h1>
      </header>

      <AccountClient
        initialName={profile.display_name}
        initialDeletionRequestedAt={profile.deletion_requested_at}
        initialEmailNotifications={profile.email_notifications}
      />

      <BottomNav />
    </div>
  );
}
