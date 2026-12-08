import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function PrivacyPage() {
  const supportEmail = process.env.SUPPORT_EMAIL || "karimovaleyla000@gmail.com";

  return (
    <div className="min-h-screen w-full max-w-[680px] mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-xl">
      <header className="flex items-center justify-between gap-gutter-md">
        <Logo href="/" />
        <div className="flex items-center gap-gutter-sm">
          <ThemeToggle />
          <Link
            href="/"
            className="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Ana səhifə</span>
          </Link>
        </div>
      </header>

      <main className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-lg">
        <h1 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
          Məxfilik qaydaları
        </h1>

        <section className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
            1. Hansı məlumatlar toplanır?
          </h2>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Sahib üçün: Google hesabınızdan gələn e-poçt ünvanı, görünən adınız, əlavə etdiyiniz əşya məlumatları, şəkillər, istəyə bağlı əlaqə nömrəsi və QR skan sayı.
          </p>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Tapan şəxs üçün: yazdığınız mesaj, istəyə bağlı adınız və yalnız özünüz paylaşsanız məkan koordinatlarınız. Skan edənin kimliyi saxlanılmır.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
            2. Məlumatlar nə üçün istifadə olunur?
          </h2>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Yalnız itmiş əşyanın sahibinə qaytarılması, sahib ilə tapan arasında gizli yazışmanın qurulması və əşya barədə məlumatın göstərilməsi üçün istifadə olunur.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
            3. Kimlər görür?
          </h2>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            QR etiketi oxudan şəxs yalnız aktiv əşyanın adını, qeydini, şəklini və sizin icazə verdiyiniz hallarda telefon nömrənizi görür. Nömrə açarları bağlı olduqda nömrə heç vaxt paylaşılmır.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
            4. Nə qədər saxlanılır və necə silinir?
          </h2>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Yazışmalar və paylaşılan məkanlar sahib tərəfindən silinənə qədər saxlanılır. Sahib istənilən vaxt əşyanı və ya yazışmanı paneldən silə bilər.
          </p>
          <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Tapan şəxs göndərdiyi mesajın və ya məkanın silinməsi üçün{" "}
            <a href={`mailto:${supportEmail}`} className="text-primary underline">
              {supportEmail}
            </a>{" "}
            ünvanına müraciət edə bilər.
          </p>
        </section>
      </main>
    </div>
  );
}
