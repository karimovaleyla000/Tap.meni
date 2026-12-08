import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { WelcomeForm } from "@/components/WelcomeForm";

export default async function WelcomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("consented_at, display_name")
    .eq("user_id", user.id)
    .single();

  if (profile?.consented_at) {
    redirect("/dashboard");
  }

  const suggestedName =
    profile?.display_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    "";

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg py-gutter-xl flex flex-col justify-between gap-gutter-2xl">
      <header className="flex items-center">
        <Logo href="/" />
      </header>

      <main className="my-auto">
        <WelcomeForm initialName={suggestedName} />
      </main>

      <div aria-hidden="true" />
    </div>
  );
}
