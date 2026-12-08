import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg py-gutter-xl flex flex-col justify-between gap-gutter-2xl">
      <header>
        <Logo href="/" />
      </header>

      <main className="my-auto">
        <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col items-center text-center gap-gutter-md">
          <div className="w-14 h-14 rounded-full bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
              search_off
            </span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
            Səhifə tapılmadı
          </h1>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Axtardığınız səhifə mövcud deyil və ya ünvanı dəyişdirilib.
          </p>
          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors duration-state-change"
          >
            <span>Ana səhifəyə qayıt</span>
          </Link>
        </section>
      </main>

      <div aria-hidden="true" />
    </div>
  );
}
