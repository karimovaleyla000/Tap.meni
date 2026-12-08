import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getPublicItemByCode } from "@/lib/actions/finder";
import { Logo } from "@/components/Logo";
import { FinderClient } from "@/components/FinderClient";
import { messages } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Tap Məni",
  robots: { index: false, follow: false },
};

export default async function FinderPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const item = await getPublicItemByCode(code);
  const cookieStore = await cookies();
  const existingChatToken = cookieStore.get(`tm_chat_${code}`)?.value || null;

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-xl">
      <header className="flex items-center justify-between py-gutter-xs">
        <Logo href="" />
      </header>

      {!item || !item.isActive ? (
        <main className="my-auto">
          <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col items-center text-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-lavender dark:bg-dark-lavender text-light-text-muted flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                qr_code_2
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
              {messages.finder.inactive}
            </h1>
            <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
              {messages.finder.inactiveDesc}
            </p>
          </section>
        </main>
      ) : (
        <FinderClient item={item} existingChatToken={existingChatToken} />
      )}
    </div>
  );
}
