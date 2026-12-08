"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-[44px] h-[44px] rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface" />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Açıq rejimə keç" : "Qaranlıq rejimə keç"}
      title={isDark ? "Açıq rejim" : "Qaranlıq rejim"}
      className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender transition-colors duration-state-change"
    >
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
        {isDark ? "light_mode" : "dark_mode"}
      </span>
    </button>
  );
}
