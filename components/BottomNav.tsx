"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { messages } from "@/lib/i18n";

export function BottomNav() {
  const pathname = usePathname();
  const isAccount = pathname.startsWith("/dashboard/account");
  const isNew = pathname.startsWith("/dashboard/new");
  const isItems = !isAccount && !isNew;

  return (
    <nav
      aria-label="Əsas naviqasiya"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[448px] bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl shadow-[0_8px_24px_rgba(46,26,94,0.12)] px-gutter-sm py-gutter-xs grid grid-cols-3 gap-gutter-xs z-20"
    >
      <Link
        href="/dashboard"
        aria-current={isItems ? "page" : undefined}
        className={`flex flex-col items-center justify-center min-h-[48px] rounded-md transition-colors duration-state-change ${
          isItems
            ? "bg-light-lavender dark:bg-dark-lavender text-light-on-lavender dark:text-dark-on-lavender"
            : "text-light-text-muted dark:text-dark-text-muted hover:text-light-ink dark:hover:text-dark-ink"
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] ${isItems ? "text-primary" : ""}`}
          style={isItems ? { fontVariationSettings: "'FILL' 1" } : undefined}
          aria-hidden="true"
        >
          inventory_2
        </span>
        <span className="font-label text-label-sm">{messages.dashboard.navItems}</span>
      </Link>

      <Link
        href="/dashboard/new"
        aria-current={isNew ? "page" : undefined}
        className={`flex flex-col items-center justify-center min-h-[48px] rounded-md transition-colors duration-state-change ${
          isNew
            ? "bg-light-lavender dark:bg-dark-lavender text-light-on-lavender dark:text-dark-on-lavender"
            : "text-light-text-muted dark:text-dark-text-muted hover:text-light-ink dark:hover:text-dark-ink"
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] ${isNew ? "text-primary" : ""}`}
          style={isNew ? { fontVariationSettings: "'FILL' 1" } : undefined}
          aria-hidden="true"
        >
          add_box
        </span>
        <span className="font-label text-label-sm">{messages.dashboard.navAdd}</span>
      </Link>

      <Link
        href="/dashboard/account"
        aria-current={isAccount ? "page" : undefined}
        className={`flex flex-col items-center justify-center min-h-[48px] rounded-md transition-colors duration-state-change ${
          isAccount
            ? "bg-light-lavender dark:bg-dark-lavender text-light-on-lavender dark:text-dark-on-lavender"
            : "text-light-text-muted dark:text-dark-text-muted hover:text-light-ink dark:hover:text-dark-ink"
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] ${isAccount ? "text-primary" : ""}`}
          style={isAccount ? { fontVariationSettings: "'FILL' 1" } : undefined}
          aria-hidden="true"
        >
          person
        </span>
        <span className="font-label text-label-sm">{messages.dashboard.navAccount}</span>
      </Link>
    </nav>
  );
}
