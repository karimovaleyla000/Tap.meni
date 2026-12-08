"use client";

import { useState } from "react";
import Link from "next/link";
import { completeOnboarding } from "@/lib/actions/auth";
import { messages } from "@/lib/i18n";

export function WelcomeForm({ initialName }: { initialName: string }) {
  const [displayName, setDisplayName] = useState(initialName);
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consented) {
      setError(messages.welcome.consentError);
      return;
    }
    setLoading(true);
    setError(null);
    const res = await completeOnboarding({ displayName, consented });
    if (res?.error) {
      setError(res.error);
      setLoading(false);
    }
  }

  return (
    <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-xl">
      <div className="flex flex-col gap-gutter-xs">
        <div className="w-12 h-12 rounded-md bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center mb-gutter-xs">
          <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
            waving_hand
          </span>
        </div>
        <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
          {messages.welcome.title}
        </h1>
        <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
          {messages.welcome.subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-xl">
        <label className="flex flex-col gap-gutter-xs w-full">
          <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
            {messages.welcome.nameLabel}
          </span>
          <input
            type="text"
            required
            maxLength={50}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={messages.welcome.namePlaceholder}
            className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright focus:ring-2 focus:ring-orange-bright/20"
          />
          <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
            {messages.welcome.nameHint}
          </span>
        </label>

        <label className="flex items-start gap-gutter-md cursor-pointer min-h-[44px]">
          <input
            type="checkbox"
            checked={consented}
            onChange={(e) => setConsented(e.target.checked)}
            className="mt-1 w-5 h-5 rounded-sm border-light-border dark:border-dark-border text-primary focus:ring-orange-bright"
          />
          <span className="font-body text-body-md text-light-text dark:text-dark-text">
            {messages.welcome.consent}{" "}
            <Link href="/privacy" className="text-primary underline">
              ({messages.home.privacyLink})
            </Link>
          </span>
        </label>

        {error && (
          <p className="font-label text-label-sm text-light-error dark:text-dark-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
        >
          <span>{loading ? messages.common.loading : messages.welcome.submit}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </form>
    </section>
  );
}
