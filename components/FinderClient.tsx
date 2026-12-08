"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { recordScan, startConversation } from "@/lib/actions/finder";
import type { PublicFinderItem } from "@/lib/actions/finder";
import { ITEM_TYPE_META } from "@/lib/item-icons";
import { messages } from "@/lib/i18n";

interface FinderClientProps {
  item: PublicFinderItem;
  existingChatToken: string | null;
}

export function FinderClient({ item, existingChatToken }: FinderClientProps) {
  const router = useRouter();
  const [finderName, setFinderName] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [locStatus, setLocStatus] = useState<string | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    recordScan(item.code);
    try {
      const savedDraft = sessionStorage.getItem(`tm_draft_${item.code}`);
      if (savedDraft) setBody(savedDraft);
    } catch {
      // sessionStorage əlçatan deyilsə keç
    }
  }, [item.code]);

  function handleBodyChange(val: string) {
    setBody(val);
    try {
      sessionStorage.setItem(`tm_draft_${item.code}`, val);
    } catch {
      // ignore
    }
  }

  function handleShareLocation() {
    if (!navigator.geolocation) {
      setLocStatus(messages.finder.locationError);
      return;
    }
    setLocLoading(true);
    setLocStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocStatus(messages.finder.locationAdded);
        setLocLoading(false);
      },
      () => {
        setLocStatus(messages.finder.locationError);
        setLocLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) {
      setError(messages.finder.emptyMessage);
      return;
    }
    setSending(true);
    setError(null);

    try {
      const res = await startConversation({
        code: item.code,
        finderName: finderName.trim() || null,
        body: body.trim(),
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        website,
      });

      if (res?.error) {
        setError(res.error);
        setSending(false);
        return;
      }

      if (res?.token) {
        try {
          sessionStorage.removeItem(`tm_draft_${item.code}`);
        } catch {
          // ignore
        }
        router.push(`/c/${res.token}`);
      }
    } catch {
      setError(messages.common.networkError);
      setSending(false);
    }
  }

  const meta = ITEM_TYPE_META[item.type] || ITEM_TYPE_META.key;

  return (
    <main className="flex flex-col gap-gutter-xl pb-gutter-xl">
      {/* Return to existing chat if same browser */}
      {existingChatToken && (
        <Link
          href={`/c/${existingChatToken}`}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-lg rounded-md bg-light-lavender dark:bg-dark-lavender border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink font-label text-label-sm"
        >
          <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
            forum
          </span>
          <span>{messages.finder.returnToChat}</span>
        </Link>
      )}

      {/* Lost Alert Block */}
      {item.isLost && (
        <section
          aria-label="İtmiş əşya xəbərdarlığı"
          className="bg-light-error/10 dark:bg-dark-error/10 border-2 border-light-error dark:border-dark-error rounded-lg p-gutter-lg flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs text-light-error dark:text-dark-error">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                warning
              </span>
              <h1 className="font-headline text-headline-md text-light-error dark:text-dark-error">
                {messages.finder.lostBanner}
              </h1>
            </div>
            {item.lostDate && (
              <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums">
                {item.lostDate}
              </span>
            )}
          </div>
          {item.lostMessage && (
            <p className="font-body text-body-md text-light-text dark:text-dark-text">
              {item.lostMessage}
            </p>
          )}
          {item.rewardNote && (
            <div className="inline-flex items-center gap-gutter-xs self-start bg-light-surface dark:bg-dark-surface border border-light-error/30 rounded-md px-gutter-md py-gutter-xs">
              <span
                className="material-symbols-outlined text-[18px] text-light-error dark:text-dark-error"
                aria-hidden="true"
              >
                redeem
              </span>
              <span className="font-label text-label-sm text-light-error dark:text-dark-error">
                {messages.finder.rewardPrefix} {item.rewardNote}
              </span>
            </div>
          )}
        </section>
      )}

      {/* Item Photo, Name & Note */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg overflow-hidden shadow-[0_8px_24px_rgba(46,26,94,0.08)]">
        {item.photoUrl && (
          <img
            src={item.photoUrl}
            alt={item.name}
            className="w-full h-56 object-cover"
          />
        )}
        <div className="p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-md bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                {meta.icon}
              </span>
            </div>
            <div>
              <h2 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
                {item.name}
              </h2>
              <p className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
                Sahibi: {item.ownerDisplayName}
              </p>
            </div>
          </div>

          {item.note && (
            <p className="font-body text-body-md text-light-text dark:text-dark-text pt-gutter-xs">
              {item.note}
            </p>
          )}

          {item.type === "pet" &&
            (item.breed || item.color || item.ageText || item.temperament) && (
              <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-border dark:border-dark-border font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
                {item.breed && <div>Cins: {item.breed}</div>}
                {item.color && <div>Rəng: {item.color}</div>}
                {item.ageText && <div>Yaş: {item.ageText}</div>}
                {item.temperament && (
                  <div className="col-span-2">Xarakter: {item.temperament}</div>
                )}
              </div>
            )}
        </div>
      </section>

      {/* Finder Message Form */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-lg">
        <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
          {messages.finder.contactTitle}
        </h2>

        {/* Quick Message Chips */}
        <div
          className="flex flex-wrap gap-gutter-sm"
          role="group"
          aria-label="Hazır mesajlar"
        >
          {messages.finder.quickMessages.map((msg) => (
            <button
              key={msg}
              type="button"
              onClick={() => handleBodyChange(msg)}
              className="min-h-[44px] px-gutter-md py-gutter-xs rounded-full bg-light-lavender dark:bg-dark-lavender text-light-on-lavender dark:text-dark-on-lavender hover:bg-light-border dark:hover:bg-dark-border font-label text-label-sm transition-colors duration-state-change text-left"
            >
              {msg}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
          {/* Honeypot */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
              {messages.finder.nameLabel}
            </span>
            <input
              type="text"
              maxLength={50}
              value={finderName}
              onChange={(e) => setFinderName(e.target.value)}
              placeholder={messages.finder.namePlaceholder}
              className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright focus:ring-2 focus:ring-orange-bright/20"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
              {messages.finder.messageLabel} *
            </span>
            <textarea
              rows={3}
              maxLength={500}
              value={body}
              onChange={(e) => handleBodyChange(e.target.value)}
              placeholder={messages.finder.messagePlaceholder}
              className="w-full p-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright focus:ring-2 focus:ring-orange-bright/20"
            />
          </label>

          {/* Share Location Button */}
          <div className="flex flex-col gap-gutter-xs">
            <button
              type="button"
              disabled={locLoading}
              onClick={handleShareLocation}
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-lg rounded-md bg-light-lavender dark:bg-dark-lavender text-light-ink dark:text-dark-ink hover:bg-light-border dark:hover:bg-dark-border font-label text-label-sm transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                my_location
              </span>
              <span>
                {locLoading ? messages.common.loading : messages.finder.shareLocation}
              </span>
            </button>
            {locStatus && (
              <p
                className={`font-label text-label-sm ${
                  coords
                    ? "text-light-success dark:text-dark-success"
                    : "text-light-text-muted dark:text-dark-text-muted"
                }`}
              >
                {locStatus}
              </p>
            )}
          </div>

          <p className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
            {messages.finder.privacyNotice}
          </p>

          {error && (
            <p className="font-label text-label-sm text-light-error dark:text-dark-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
          >
            <span>{sending ? messages.common.loading : messages.finder.send}</span>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              send
            </span>
          </button>
        </form>

        {/* Direct Contact Buttons (only rendered if enabled by owner) */}
        {(item.callPhone || item.whatsappPhone) && (
          <div className="grid grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-border dark:border-dark-border">
            {item.callPhone && (
              <a
                href={`tel:${item.callPhone}`}
                className="inline-flex items-center justify-center gap-gutter-xs min-h-[52px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-lg transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  call
                </span>
                <span>{messages.finder.call}</span>
              </a>
            )}
            {item.whatsappPhone && (
              <a
                href={`https://wa.me/${item.whatsappPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs min-h-[52px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-lg transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[20px] text-light-success dark:text-dark-success"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span>{messages.finder.whatsapp}</span>
              </a>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
