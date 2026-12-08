"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  requestAccountDeletion,
  restoreAccount,
  signOut,
  updateProfile,
  updateEmailNotifications,
} from "@/lib/actions/auth";
import { messages } from "@/lib/i18n";

export function AccountClient({
  initialName,
  initialDeletionRequestedAt,
  initialEmailNotifications,
}: {
  initialName: string;
  initialDeletionRequestedAt: string | null;
  initialEmailNotifications: boolean;
}) {
  const [displayName, setDisplayName] = useState(initialName);
  const [notifications, setNotifications] = useState(initialEmailNotifications);
  const [deletionRequestedAt, setDeletionRequestedAt] = useState<string | null>(
    initialDeletionRequestedAt
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await updateProfile({ displayName });
    setSaving(false);
    if (res?.error) {
      setFeedback(res.error);
    } else {
      setFeedback(messages.account.saved);
    }
  }

  return (
    <main className="flex flex-col gap-gutter-xl">
      <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-lg">
        <form onSubmit={handleSaveName} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
              {messages.account.nameLabel}
            </span>
            <input
              type="text"
              required
              maxLength={50}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text font-body text-body-md focus:outline-none focus:border-orange-bright focus:ring-2 focus:ring-orange-bright/20"
            />
          </label>

          {feedback && (
            <p className="font-label text-label-sm text-primary">{feedback}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[48px] px-gutter-xl rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
          >
            {saving ? messages.common.saving : messages.account.saveName}
          </button>
        </form>

        <label className="flex items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-border dark:border-dark-border">
          <span>E-poçtla yeni mesaj bildirişləri</span>
          <input type="checkbox" checked={notifications} onChange={async (e) => { const next = e.target.checked; setNotifications(next); const res = await updateEmailNotifications(next); if (res.error) { setNotifications(!next); setFeedback(res.error); } }} className="w-5 h-5" />
        </label>

        {/* Görünüş seçimi */}
        <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-border dark:border-dark-border">
          <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
            {messages.account.themeLabel}
          </span>
          <div className="grid grid-cols-3 gap-gutter-xs bg-light-background dark:bg-dark-background p-gutter-xs rounded-md border border-light-border dark:border-dark-border">
            {[
              { id: "system", label: messages.account.themeSystem },
              { id: "light", label: messages.account.themeLight },
              { id: "dark", label: messages.account.themeDark },
            ].map((t) => {
              const active = mounted && theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`min-h-[44px] rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                    active
                      ? "bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink shadow-sm"
                      : "text-light-text-muted dark:text-dark-text-muted hover:text-light-ink dark:hover:text-dark-ink"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <form action={signOut}>
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-lg transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            logout
          </span>
          <span>{messages.account.logout}</span>
        </button>
      </form>

      <section className="pt-gutter-md border-t border-light-border dark:border-dark-border flex flex-col gap-gutter-md">
        {deletionRequestedAt ? (
          <div className="bg-light-error/10 border border-light-error rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-light-error dark:text-dark-error">
              Hesabınız 7 günlük silinmə gözləməsindədir. Bu müddətdə QR etiketləriniz aktiv deyil.
            </p>
            <button
              type="button"
              disabled={deleting}
              onClick={async () => {
                setDeleting(true);
                const res = await restoreAccount();
                if (!res?.error) setDeletionRequestedAt(null);
                else setFeedback(res.error);
                setDeleting(false);
              }}
              className="w-full min-h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-label-lg disabled:opacity-60"
            >
              Hesabı bərpa et
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={deleting}
            onClick={async () => {
              if (
                !window.confirm(
                  "Hesabınız 7 gün gözləmədə qalacaq, bu müddətdə etiketlər aktiv olmayacaq. Davam etmək istəyirsiniz?"
                )
              ) {
                return;
              }
              setDeleting(true);
              const res = await requestAccountDeletion();
              if (!res?.error) setDeletionRequestedAt(new Date().toISOString());
              else setFeedback(res.error);
              setDeleting(false);
            }}
            className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl rounded-md bg-light-error text-on-primary hover:opacity-90 font-label text-label-lg transition-opacity duration-state-change disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              delete_forever
            </span>
            <span>Hesabı sil</span>
          </button>
        )}
      </section>
    </main>
  );
}
