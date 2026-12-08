import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  const content = (
    <span className="inline-flex items-center gap-gutter-sm min-h-[44px]">
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M18 3C11.3726 3 6 8.37258 6 15C6 22.875 18 33 18 33C18 33 30 22.875 30 15C30 8.37258 24.6274 3 18 3Z"
          fill="#C2410C"
        />
        <circle cx="13.5" cy="12" r="1.75" fill="#FFF8F1" />
        <circle cx="18" cy="10.25" r="1.75" fill="#FFF8F1" />
        <circle cx="22.5" cy="12" r="1.75" fill="#FFF8F1" />
        <path
          d="M18 13.75C15.6 13.75 14 15.4 14 17.3C14 18.7 15.1 19.75 16.5 19.75C17.2 19.75 17.6 19.45 18 19.45C18.4 19.45 18.8 19.75 19.5 19.75C20.9 19.75 22 18.7 22 17.3C22 15.4 20.4 13.75 18 13.75Z"
          fill="#FFF8F1"
        />
      </svg>
      <span className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
        Tap Məni
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-bright"
    >
      {content}
    </Link>
  );
}
