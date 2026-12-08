"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { messages } from "@/lib/i18n";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function handleEmailLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSent(false);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) setError("Giriş keçidi göndərilmədi. Yenidən cəhd edin.");
      else setSent(true);
    } catch {
      setError("Giriş xidməti hazırda əlçatan deyil.");
    } finally { setLoading(false); }
  }

  async function handleGoogleLogin() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (authError) {
        setError("Google ilə giriş zamanı xəta baş verdi. Yenidən cəhd edin.");
        setLoading(false);
      }
    } catch {
      setError("Supabase bağlantısı qurulmayıb (.env.local yoxlayın).");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full max-w-[480px] mx-auto px-gutter-lg py-gutter-xl flex flex-col justify-between gap-gutter-2xl">
      <header className="flex items-center justify-between">
        <Logo href="/" />
        <ThemeToggle />
      </header>

      <main className="my-auto">
        <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <div className="w-12 h-12 rounded-md bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center mb-gutter-xs">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                login
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
              {messages.login.title}
            </h1>
            <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
              {messages.login.subtitle}
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center gap-gutter-md min-h-[52px] px-gutter-xl py-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{loading ? messages.common.loading : messages.login.googleButton}</span>
          </button>

          <form onSubmit={handleEmailLogin} className="flex flex-col gap-gutter-sm border-t border-light-border dark:border-dark-border pt-gutter-md">
            <label htmlFor="login-email" className="font-label text-label-sm">E-poçtla giriş</label>
            <input id="login-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-poçt ünvanınız" className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border" />
            <button type="submit" disabled={loading} className="min-h-[48px] rounded-md bg-primary text-on-primary font-label disabled:opacity-60">Giriş keçidi göndər</button>
            {sent && <p role="status">Giriş keçidini e-poçt qutunuzda yoxlayın.</p>}
          </form>

          {error && (
            <p className="font-label text-label-sm text-light-error dark:text-dark-error">
              {error}
            </p>
          )}

          <p className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted text-center">
            {messages.login.privacyNote}{" "}
            <Link href="/privacy" className="text-primary underline">
              {messages.home.privacyLink}
            </Link>
          </p>

          <div className="pt-gutter-sm border-t border-light-border dark:border-dark-border text-center">
            <Link
              href="/demo"
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-primary hover:underline"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                science
              </span>
              <span>Giriş etmədən Nümunə (Demo) rejimində bax</span>
            </Link>
          </div>
        </section>
      </main>

      <div aria-hidden="true" />
    </div>
  );
}
