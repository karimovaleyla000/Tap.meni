"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg py-gutter-xl flex flex-col justify-between gap-gutter-2xl">
      <header>
        <Logo href="/" />
      </header>

      <main className="my-auto">
        <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col items-center text-center gap-gutter-md">
          <div className="w-14 h-14 rounded-full bg-light-error/10 text-light-error dark:text-dark-error flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
              error
            </span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
            Xəta baş verdi
          </h1>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Gözlənilməz xəta yarandı. Zəhmət olmasa yenidən cəhd edin.
          </p>
          <div className="w-full flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={reset}
              className="w-full min-h-[52px] px-gutter-xl rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg"
            >
              Yenidən cəhd et
            </button>
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center min-h-[48px] px-gutter-xl rounded-md border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink font-label text-label-lg"
            >
              Ana səhifə
            </Link>
          </div>
        </section>
      </main>

      <div aria-hidden="true" />
    </div>
  );
}
