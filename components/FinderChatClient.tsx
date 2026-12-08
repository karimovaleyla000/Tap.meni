"use client";

import { useEffect, useRef, useState } from "react";
import { getFinderConversation, sendFinderMessage } from "@/lib/actions/finder";
import { messages } from "@/lib/i18n";
import type { Message } from "@/lib/types";

interface FinderChatClientProps {
  token: string;
  itemName: string;
  ownerName: string;
  initialStatus: string;
  initialMessages: Message[];
}

export function FinderChatClient({
  token,
  itemName,
  ownerName,
  initialStatus,
  initialMessages,
}: FinderChatClientProps) {
  const [chatMessages, setChatMessages] = useState<Message[]>(initialMessages);
  const [status, setStatus] = useState(initialStatus);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length]);

  async function handleManualRefresh() {
    setRefreshing(true);
    const data = await getFinderConversation(token);
    if (data) {
      setChatMessages(data.messages);
      setStatus(data.conversation.status);
    }
    setRefreshing(false);
  }

  // Hər 10 saniyədən bir yenilənir, arxa planda dayanır
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    async function refresh() {
      if (document.visibilityState !== "visible") return;
      const data = await getFinderConversation(token);
      if (data) {
        setChatMessages(data.messages);
        setStatus(data.conversation.status);
      }
    }

    function startPolling() {
      if (timer) clearInterval(timer);
      if (document.visibilityState === "visible") {
        timer = setInterval(refresh, 10000);
      }
    }

    startPolling();
    document.addEventListener("visibilitychange", startPolling);
    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", startPolling);
    };
  }, [token]);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Kopyalama mümkün olmadıqda səssiz keç
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) {
      setError(messages.finder.emptyMessage);
      return;
    }
    setSending(true);
    setError(null);
    try {
    const res = await sendFinderMessage(token, { body: body.trim() });
    if (res?.error) {
      setError(res.error);
      setSending(false);
      return;
    }
    setBody("");
    const updated = await getFinderConversation(token);
    if (updated) {
      setChatMessages(updated.messages);
      setStatus(updated.conversation.status);
    }
    setSending(false);
    } catch {
      setError(messages.common.networkError);
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto flex flex-col">
      <header className="sticky top-0 z-20 bg-light-background dark:bg-dark-background border-b border-light-border dark:border-dark-border px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col min-w-0">
          <h1 className="font-headline text-headline-md text-light-ink dark:text-dark-ink truncate">
            {itemName}
          </h1>
          <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
            Sahibi: {ownerName}
          </span>
        </div>

        <div className="flex items-center gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={refreshing}
            aria-label="Yenilə"
            title="Mesajları yenilə"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink"
          >
            <span
              className={`material-symbols-outlined text-[20px] ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            >
              refresh
            </span>
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-md bg-light-lavender dark:bg-dark-lavender text-light-ink dark:text-dark-ink font-label text-label-sm shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              {copied ? "check" : "content_copy"}
            </span>
            <span>{copied ? messages.chat.linkCopied : messages.chat.copyLink}</span>
          </button>
        </div>
      </header>

      {/* Keçidi saxlamaq bildirişi */}
      <div className="px-gutter-lg pt-gutter-md">
        <div className="bg-light-lavender dark:bg-dark-lavender border border-light-border dark:border-dark-border rounded-lg px-gutter-md py-gutter-sm font-label text-label-sm text-light-ink dark:text-dark-ink">
          {messages.chat.saveLinkNote}
        </div>
      </div>

      {/* Mesajlar */}
      <main className="flex-1 px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md">
        {chatMessages.map((msg) => {
          const isMine = msg.sender === "finder";
          const time = new Date(msg.created_at).toLocaleTimeString("az-AZ", {
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <div key={msg.id} className="flex flex-col gap-gutter-xs">
              <div
                className={`max-w-[82%] rounded-lg p-gutter-md flex flex-col gap-gutter-xs ${
                  isMine
                    ? "self-end bg-primary text-on-primary rounded-tr-sm shadow-[0_8px_24px_rgba(46,26,94,0.08)]"
                    : "self-start bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text rounded-tl-sm shadow-[0_8px_24px_rgba(46,26,94,0.06)]"
                }`}
              >
                <p className="font-body text-body-md whitespace-pre-wrap break-words">
                  {msg.body}
                </p>
                <span
                  className={`font-label text-label-sm tabular-nums ${
                    isMine
                      ? "text-on-primary/80 self-end"
                      : "text-light-text-muted dark:text-dark-text-muted"
                  }`}
                >
                  {time}
                </span>
              </div>

              {msg.latitude != null && msg.longitude != null && (
                <a
                  href={`https://maps.google.com/?q=${msg.latitude},${msg.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-end max-w-[82%] bg-light-lavender dark:bg-dark-lavender border border-light-border dark:border-dark-border rounded-lg p-gutter-md flex items-center gap-gutter-sm font-label text-label-sm text-light-ink dark:text-dark-ink hover:border-orange-bright"
                >
                  <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                    location_on
                  </span>
                  <span>{messages.chat.locationShared}</span>
                </a>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </main>

      {/* Yazı sahəsi və ya bağlı status */}
      <footer className="sticky bottom-0 bg-light-surface dark:bg-dark-surface border-t border-light-border dark:border-dark-border px-gutter-lg py-gutter-md flex flex-col gap-gutter-sm">
        {status !== "open" ? (
          <p className="text-center font-label text-label-sm text-light-text-muted dark:text-dark-text-muted py-gutter-sm">
            {messages.chat.closedBanner}
          </p>
        ) : (
          <form onSubmit={handleSend} className="flex flex-col gap-gutter-xs">
            {error && (
              <p className="font-label text-label-sm text-light-error dark:text-dark-error">
                {error}
              </p>
            )}
            <div className="flex items-center gap-gutter-sm">
              <input
                type="text"
                maxLength={500}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={messages.chat.placeholder}
                className="flex-1 min-h-[48px] px-gutter-lg rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label={messages.chat.send}
                className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-md bg-primary hover:bg-primary-hover text-on-primary transition-colors duration-state-change disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  send
                </span>
              </button>
            </div>
          </form>
        )}
      </footer>
    </div>
  );
}
