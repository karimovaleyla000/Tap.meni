import type { Metadata } from "next";
import { getFinderConversation } from "@/lib/actions/finder";
import { FinderChatClient } from "@/components/FinderChatClient";
import { Logo } from "@/components/Logo";
import { messages } from "@/lib/i18n";
import type { Message } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tap Məni — Yazışma",
  robots: { index: false, follow: false },
};

export default async function FinderChatPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const data = await getFinderConversation(token);

  if (!data) {
    return (
      <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-xl">
        <header>
          <Logo href="" />
        </header>
        <main className="my-auto">
          <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] text-center">
            <h1 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
              {messages.chat.notFound}
            </h1>
          </section>
        </main>
      </div>
    );
  }

  return (
    <FinderChatClient
      token={token}
      itemName={data.itemName}
      ownerName={data.ownerName}
      initialStatus={data.conversation.status}
      initialMessages={data.messages as Message[]}
    />
  );
}
