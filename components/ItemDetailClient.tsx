"use client";

import { useState } from "react";
import Link from "next/link";
import { deleteItem, setItemActive, setLostMode } from "@/lib/actions/items";
import { QrPrintCard } from "@/components/QrPrintCard";
import { ItemForm } from "@/components/ItemForm";
import { messages } from "@/lib/i18n";
import type { Item } from "@/lib/types";

interface ConversationPreview {
  id: string;
  finder_name: string | null;
  status: string;
  updated_at: string;
  lastMessage: string;
  unreadCount: number;
}

interface ItemDetailClientProps {
  item: Item;
  photoUrl: string | null;
  conversations: ConversationPreview[];
}

export function ItemDetailClient({
  item,
  photoUrl,
  conversations,
}: ItemDetailClientProps) {
  const [isActive, setIsActive] = useState(item.is_active);
  const [code, setCode] = useState(item.code);
  const [isLost, setIsLost] = useState(item.is_lost);
  const [lostDate, setLostDate] = useState(
    item.lost_date || new Date().toISOString().slice(0, 10)
  );
  const [lostMessage, setLostMessage] = useState(item.lost_message || "");
  const [rewardNote, setRewardNote] = useState(item.reward_note || "");
  const [lostSaving, setLostSaving] = useState(false);
  const [lostFeedback, setLostFeedback] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);

  async function handleToggleActive(nextActive: boolean) {
    setIsActive(nextActive);
    const res = await setItemActive(item.id, nextActive);
    if (res?.error) {
      setIsActive(!nextActive);
    }
  }

  async function handleToggleLost(nextLost: boolean) {
    setIsLost(nextLost);
    setLostFeedback(null);
    if (!nextLost) {
      const res = await setLostMode(item.id, { isLost: false });
      if (res?.error) {
        setIsLost(true);
        setLostFeedback(res.error);
      }
    }
  }

  async function handleSaveLost(e: React.FormEvent) {
    e.preventDefault();
    setLostSaving(true);
    setLostFeedback(null);
    const res = await setLostMode(item.id, {
      isLost: true,
      lostDate,
      lostMessage,
      rewardNote,
    });
    setLostSaving(false);
    if (res?.error) {
      setLostFeedback(res.error);
    } else {
      setLostFeedback(messages.account.saved);
    }
  }

  async function handleDelete() {
    if (!window.confirm(messages.itemDetail.deleteConfirm)) {
      return;
    }
    setDeleting(true);
    await deleteItem(item.id);
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
            {messages.itemForm.editTitle}
          </h2>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="min-h-[44px] px-gutter-md rounded-md border border-light-border dark:border-dark-border font-label text-label-sm text-light-ink dark:text-dark-ink"
          >
            {messages.common.cancel}
          </button>
        </div>
        <ItemForm
          initialItem={item}
          initialPhotoUrl={photoUrl}
          onSaved={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <QrPrintCard
        itemId={item.id}
        itemName={item.name}
        initialCode={item.code}
        onCodeChange={setCode}
      />

      {isLost && <button type="button" onClick={async () => {
        const url = `${window.location.origin}/t/${code}`;
        const text = `${item.name} itirilib. Əşyanı tapsanız, bu keçiddən sahibinə xəbər verin: ${url}`;
        try { if (navigator.share) await navigator.share({ title: "İtirilmiş əşya", text }); else { await navigator.clipboard.writeText(text); setLostFeedback("Paylaşım mətni kopyalandı"); } } catch { setLostFeedback("Paylaşım tamamlanmadı"); }
      }} className="min-h-[48px] rounded-md border border-light-border dark:border-dark-border font-label">İtirilmiş əşyanı paylaş</button>}

      {/* Status Toggles */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-md">
        <label className="flex items-center justify-between gap-gutter-md min-h-[44px] cursor-pointer">
          <div className="flex flex-col">
            <span className="font-body text-body-lg text-light-ink dark:text-dark-ink">
              {messages.itemDetail.activeToggle}
            </span>
            <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
              {messages.itemDetail.activeHint}
            </span>
          </div>
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => handleToggleActive(e.target.checked)}
            className="w-5 h-5 rounded-sm border-light-border text-primary focus:ring-orange-bright"
          />
        </label>

        <div className="h-px bg-light-border dark:bg-dark-border" />

        <label className="flex items-center justify-between gap-gutter-md min-h-[44px] cursor-pointer">
          <div className="flex flex-col">
            <span className="font-body text-body-lg text-light-error dark:text-dark-error">
              {messages.itemDetail.lostToggle}
            </span>
            <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
              {messages.itemDetail.lostHint}
            </span>
          </div>
          <input
            type="checkbox"
            checked={isLost}
            onChange={(e) => handleToggleLost(e.target.checked)}
            className="w-5 h-5 rounded-sm border-light-border text-light-error focus:ring-light-error"
          />
        </label>

        {isLost && (
          <form
            onSubmit={handleSaveLost}
            className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-border dark:border-dark-border"
          >
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                {messages.itemDetail.lostDate} *
              </span>
              <input
                type="date"
                required
                max={todayStr}
                value={lostDate}
                onChange={(e) => setLostDate(e.target.value)}
                className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                {messages.itemDetail.lostMessage}
              </span>
              <textarea
                rows={2}
                maxLength={300}
                value={lostMessage}
                onChange={(e) => setLostMessage(e.target.value)}
                placeholder="Harada itirilib, nəyə diqqət etmək lazımdır..."
                className="w-full p-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                {messages.itemDetail.rewardNote}
              </span>
              <input
                type="text"
                maxLength={100}
                value={rewardNote}
                onChange={(e) => setRewardNote(e.target.value)}
                placeholder="Məsələn: 100 AZN"
                className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text font-body text-body-md"
              />
            </label>

            {lostFeedback && (
              <p className="font-label text-label-sm text-primary">
                {lostFeedback}
              </p>
            )}

            <button
              type="submit"
              disabled={lostSaving}
              className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-error text-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-60"
            >
              {lostSaving ? messages.common.saving : messages.itemDetail.saveLost}
            </button>
            <button type="button" onClick={() => handleToggleLost(false)} className="w-full min-h-[48px] rounded-md border border-light-border dark:border-dark-border font-label">Əşya tapıldı</button>
          </form>
        )}
      </section>

      {/* Conversations List */}
      <section aria-labelledby="chats-title" className="flex flex-col gap-gutter-md">
        <h2
          id="chats-title"
          className="font-headline text-headline-md text-light-ink dark:text-dark-ink"
        >
          {messages.itemDetail.chatsTitle}
        </h2>

        {conversations.length === 0 ? (
          <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg p-gutter-lg text-center font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            {messages.itemDetail.noChats}
          </div>
        ) : (
          conversations.map((conv) => (
            <Link
              key={conv.id}
              href={`/dashboard/chats/${conv.id}`}
              className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg p-gutter-lg shadow-[0_8px_24px_rgba(46,26,94,0.06)] hover:border-orange-bright flex items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <div className="w-10 h-10 rounded-full bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    person
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-body text-body-lg text-light-ink dark:text-dark-ink truncate">
                      {conv.finder_name || "Tapan şəxs"}
                    </span>
                    {conv.unreadCount > 0 && (
                      <span className="font-label text-label-sm bg-light-error text-on-primary px-gutter-sm py-0.5 rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                    {conv.status !== "open" && (
                      <span className="font-label text-label-sm bg-light-lavender dark:bg-dark-lavender text-light-text-muted dark:text-dark-text-muted px-gutter-sm py-0.5 rounded-full">
                        Bağlı
                      </span>
                    )}
                  </div>
                  <p className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted truncate">
                    {conv.lastMessage}
                  </p>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-light-text-muted shrink-0"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </Link>
          ))
        )}
      </section>

      {/* Edit & Delete */}
      <section className="grid grid-cols-2 gap-gutter-md">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-lg"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            edit
          </span>
          <span>{messages.common.edit}</span>
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-error dark:border-dark-error text-light-error dark:text-dark-error hover:bg-light-error/10 font-label text-label-lg disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            delete
          </span>
          <span>{deleting ? messages.common.loading : messages.common.delete}</span>
        </button>
      </section>
    </div>
  );
}
