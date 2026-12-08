"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  deleteConversation,
  getOwnerConversation,
  reportConversation,
  sendOwnerReply,
  setConversationStatus,
} from "@/lib/actions/chats";
import { messages } from "@/lib/i18n";
import type { Message } from "@/lib/types";

interface OwnerChatClientProps {
  conversationId: string;
  itemId: string;
  itemName: string;
  finderName: string | null;
  initialStatus: string;
  initialMessages: Message[];
}

export function OwnerChatClient({
  conversationId,
  itemId,
  itemName,
  finderName,
  initialStatus,
  initialMessages,
}: OwnerChatClientProps) {
  const [chatMessages, setChatMessages] = useState<Message[]>(initialMessages);
  const [status, setStatus] = useState(initialStatus);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<"spam" | "abuse" | "fraud" | "other">("spam");
  const [reportNote, setReportNote] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length]);

  async function handleManualRefresh() {
    setRefreshing(true);
    const data = await getOwnerConversation(conversationId);
    if (data) {
      setChatMessages(data.messages as Message[]);
      setStatus(data.conversation.status);
    }
    setRefreshing(false);
  }

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    async function refresh() {
      if (document.visibilityState !== "visible") return;
      const data = await getOwnerConversation(conversationId);
      if (data) {
        setChatMessages(data.messages as Message[]);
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
  }, [conversationId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) {
      setError(messages.finder.emptyMessage);
      return;
    }
    setSending(true);
    setError(null);
    try {
    const res = await sendOwnerReply(conversationId, body.trim());
    if (res?.error) {
      setError(res.error);
      setSending(false);
      return;
    }
    setBody("");
    const updated = await getOwnerConversation(conversationId);
    if (updated) {
      setChatMessages(updated.messages as Message[]);
      setStatus(updated.conversation.status);
    }
    setSending(false);
    } catch {
      setError(messages.common.networkError);
      setSending(false);
    }
  }

  async function handleToggleStatus() {
    setMenuOpen(false);
    const next = status === "open" ? "closed" : "open";
    const res = await setConversationStatus(conversationId, next);
    if (res?.error) {
      setError(res.error);
    } else {
      setStatus(next);
    }
  }

  async function handleDelete() {
    setMenuOpen(false);
    if (!window.confirm(messages.chat.deleteChatConfirm)) {
      return;
    }
    await deleteConversation(conversationId);
  }

  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await reportConversation(conversationId, reportReason, reportNote);
    if (res?.error) {
      setError(res.error);
    } else {
      setStatus("reported");
      setReportOpen(false);
    }
  }

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto flex flex-col">
      <header className="sticky top-0 z-20 bg-light-background dark:bg-dark-background border-b border-light-border dark:border-dark-border px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <Link
            href={`/dashboard/items/${itemId}`}
            aria-label={messages.common.back}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              arrow_back
            </span>
          </Link>
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-headline-md text-light-ink dark:text-dark-ink truncate">
              {finderName || "Tapan şəxs"}
            </h1>
            <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted truncate">
              {itemName} • Tapan şəxs
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={refreshing}
            aria-label="Yenilə"
            title="Mesajları yenilə"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender"
          >
            <span
              className={`material-symbols-outlined text-[20px] ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            >
              refresh
            </span>
          </button>
          <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Əməliyyatlar menyusu"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              more_vert
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-gutter-xs w-48 bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg shadow-[0_8px_24px_rgba(46,26,94,0.12)] p-gutter-xs flex flex-col gap-gutter-xs z-30">
              {status !== "reported" && (
                <button
                  type="button"
                  onClick={handleToggleStatus}
                  className="w-full flex items-center gap-gutter-sm px-gutter-md min-h-[44px] rounded-md text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-sm text-left"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {status === "open" ? "lock" : "lock_open"}
                  </span>
                  <span>
                    {status === "open"
                      ? messages.chat.closeChat
                      : messages.chat.reopenChat}
                  </span>
                </button>
              )}
              {status !== "reported" && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setReportOpen(true);
                  }}
                  className="w-full flex items-center gap-gutter-sm px-gutter-md min-h-[44px] rounded-md text-light-error dark:text-dark-error hover:bg-light-error/10 font-label text-label-sm text-left"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    flag
                  </span>
                  <span>Şikayət et</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleDelete}
                className="w-full flex items-center gap-gutter-sm px-gutter-md min-h-[44px] rounded-md text-light-error dark:text-dark-error hover:bg-light-error/10 font-label text-label-sm text-left"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  delete
                </span>
                <span>{messages.chat.deleteChat}</span>
              </button>
            </div>
          )}
        </div>
        </div>
      </header>

      <main className="flex-1 px-gutter-lg py-gutter-xl flex flex-col gap-gutter-md">
        {reportOpen && (
          <form
            onSubmit={handleReportSubmit}
            className="bg-light-surface dark:bg-dark-surface border-2 border-light-error dark:border-dark-error rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-headline-md text-light-error dark:text-dark-error">
              Yazışmanı şikayət et
            </h2>
            <select
              value={reportReason}
              onChange={(e) =>
                setReportReason(
                  e.target.value as "spam" | "abuse" | "fraud" | "other"
                )
              }
              className="w-full min-h-[44px] px-gutter-md rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border font-body text-body-md"
            >
              <option value="spam">Spam</option>
              <option value="abuse">Təhqir</option>
              <option value="fraud">Fırıldaqçılıq</option>
              <option value="other">Digər</option>
            </select>
            <textarea
              rows={2}
              maxLength={300}
              value={reportNote}
              onChange={(e) => setReportNote(e.target.value)}
              placeholder="Əlavə qeyd (istəyə bağlı)..."
              className="w-full p-gutter-md rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border font-body text-body-md"
            />
            <div className="flex gap-gutter-sm">
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-md bg-light-error text-on-primary font-label text-label-sm"
              >
                Göndər və çatı bağla
              </button>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="min-h-[44px] px-gutter-md rounded-md border border-light-border dark:border-dark-border font-label text-label-sm"
              >
                Ləğv et
              </button>
            </div>
          </form>
        )}
        {chatMessages.map((msg) => {
          const isMine = msg.sender === "owner";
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
                  className="self-start max-w-[82%] bg-light-lavender dark:bg-dark-lavender border border-light-border dark:border-dark-border rounded-lg p-gutter-md flex items-center gap-gutter-sm font-label text-label-sm text-light-ink dark:text-dark-ink hover:border-orange-bright"
                >
                  <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                    location_on
                  </span>
                  <span>{messages.chat.locationShared} (Xəritədə aç)</span>
                </a>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </main>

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
