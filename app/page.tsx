import Link from "next/link";
import { Logo } from "@/components/Logo";
import { HeroIllustration } from "@/components/HeroIllustration";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StepsInteractive } from "@/components/StepsInteractive";
import { messages } from "@/lib/i18n";

export default function HomePage() {
  const supportEmail = process.env.SUPPORT_EMAIL || "karimovaleyla000@gmail.com";
  const instagramUrl = process.env.INSTAGRAM_URL || "https://www.instagram.com/krmv_ley/";
  const facebookUrl = process.env.FACEBOOK_URL;

  return (
    <div className="min-h-screen w-full max-w-[960px] mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-section">
      {/* Header */}
      <header className="flex items-center justify-between gap-gutter-md">
        <Logo href="/" />
        <div className="flex items-center gap-gutter-sm">
          <ThemeToggle />
          <Link
            href="/demo"
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-gutter-md rounded-md bg-light-lavender dark:bg-dark-lavender text-light-ink dark:text-dark-ink hover:opacity-90 font-label text-label-sm transition-opacity duration-state-change"
          >
            Nümunəyə bax
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-sm transition-colors duration-state-change"
          >
            Daxil ol
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 items-center gap-gutter-2xl">
        <div className="flex flex-col gap-gutter-lg">
          <h1 className="font-headline text-display-lg md:text-[64px] md:leading-[70px] text-light-ink dark:text-dark-ink">
            <span className="text-light-ink dark:text-dark-ink">
              {messages.home.titleFirst}{" "}
            </span>
            <span className="text-primary">{messages.home.titleSecond}</span>
          </h1>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted max-w-[440px]">
            {messages.home.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-gutter-md pt-gutter-xs">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors duration-state-change shadow-[0_8px_24px_rgba(46,26,94,0.08)]"
            >
              <span>{messages.home.start}</span>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-lg transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                qr_code_scanner
              </span>
              <span>Nümunəyə bax</span>
            </Link>
          </div>
        </div>

        <Link href="/demo" aria-label="Heyvan nümunəsinə bax" className="block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
          <HeroIllustration />
        </Link>
      </section>

      {/* 3 Steps (İnteraktiv) */}
      <section id="steps" className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg md:text-[36px] text-light-ink dark:text-dark-ink">
            {messages.home.stepsTitle}
          </h2>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Ətraflı məlumat üçün addımlardan birinin üzərinə klikləyin.
          </p>
        </div>
        <StepsInteractive />
      </section>

      {/* FAQ */}
      <section id="faq" className="flex flex-col gap-gutter-lg max-w-[680px] w-full mx-auto">
        <h2 className="font-headline text-headline-lg md:text-[36px] text-light-ink dark:text-dark-ink">
          {messages.home.faqTitle}
        </h2>
        <FaqAccordion items={messages.home.faqs} />
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
            {messages.home.contactTitle}
          </h2>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            {messages.home.contactDesc}
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-sm">
          <a href="tel:+994772947406" className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-lg rounded-md border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink font-label text-label-sm"><span className="material-symbols-outlined text-[20px]" aria-hidden="true">call</span>077 294 74 06</a>
          <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(supportEmail)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-lg rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">mail</span> Gmail
          </a>
          {instagramUrl && <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center min-h-[48px] px-gutter-lg rounded-md border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink font-label text-label-sm">Instagram</a>}
          {facebookUrl && <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center min-h-[48px] px-gutter-lg rounded-md border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink font-label text-label-sm">Facebook</a>}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-light-border dark:border-dark-border pt-gutter-lg pb-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md">
        <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
          © {new Date().getFullYear()} Tap Məni
        </span>
        <Link
          href="/privacy"
          className="inline-flex items-center min-h-[44px] font-label text-label-sm text-light-ink dark:text-dark-ink hover:text-primary transition-colors duration-state-change"
        >
          {messages.home.privacyLink}
        </Link>
      </footer>
    </div>
  );
}
