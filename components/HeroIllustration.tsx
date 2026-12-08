export function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[320px] pt-6">
      {/* Lavender rounded frame */}
      <div className="relative rounded-xl bg-light-lavender dark:bg-dark-lavender border border-light-border dark:border-dark-border p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col items-center">
        {/* Dashed route path */}
        <svg
          className="absolute -top-4 -right-2 w-24 h-16 text-orange-bright pointer-events-none"
          viewBox="0 0 96 64"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 52C24 48 30 20 52 20C68 20 74 30 86 10"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
          <circle cx="86" cy="10" r="5" fill="#C2410C" />
        </svg>

        {/* Friendly dog peeking above the frame */}
        <svg
          width="180"
          height="160"
          viewBox="0 0 180 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="QR etiketli gülərüz it illüstrasiyası"
          className="-mt-12"
        >
          {/* Ears */}
          <ellipse cx="48" cy="64" rx="18" ry="30" transform="rotate(-14 48 64)" fill="#C2410C" />
          <ellipse cx="132" cy="64" rx="18" ry="30" transform="rotate(14 132 64)" fill="#C2410C" />
          {/* Head */}
          <circle cx="90" cy="68" r="44" fill="#F97316" />
          {/* Cheeks / Snout */}
          <ellipse cx="90" cy="84" rx="24" ry="18" fill="#FFF8F1" />
          {/* Eyes */}
          <circle cx="72" cy="60" r="5.5" fill="#2E1A5E" />
          <circle cx="108" cy="60" r="5.5" fill="#2E1A5E" />
          <circle cx="74" cy="58" r="1.8" fill="#FFFFFF" />
          <circle cx="110" cy="58" r="1.8" fill="#FFFFFF" />
          {/* Nose */}
          <ellipse cx="90" cy="77" rx="7" ry="5" fill="#2E1A5E" />
          {/* Smile */}
          <path
            d="M81 86C84 91 96 91 99 86"
            stroke="#2E1A5E"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Collar */}
          <rect x="58" y="106" width="64" height="12" rx="6" fill="#2E1A5E" />
          {/* QR Tag on collar */}
          <rect x="76" y="114" width="28" height="30" rx="6" fill="#FFFFFF" stroke="#2E1A5E" strokeWidth="2.5" />
          <rect x="82" y="121" width="6" height="6" fill="#2E1A5E" />
          <rect x="92" y="121" width="6" height="6" fill="#2E1A5E" />
          <rect x="82" y="131" width="6" height="6" fill="#2E1A5E" />
          <rect x="92" y="131" width="3" height="3" fill="#C2410C" />
          <rect x="95" y="134" width="3" height="3" fill="#2E1A5E" />
        </svg>

        <div className="mt-gutter-sm inline-flex items-center gap-gutter-xs bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-full px-gutter-md py-gutter-xs">
          <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
            qr_code_2
          </span>
          <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
            Oxut və tap!
          </span>
        </div>
      </div>
    </div>
  );
}
