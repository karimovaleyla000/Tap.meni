"use client";

import { useState } from "react";

interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="flex flex-col gap-gutter-sm">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={item.q}
            className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg overflow-hidden shadow-[0_8px_24px_rgba(46,26,94,0.06)]"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="w-full flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md min-h-[52px] text-left font-body text-body-lg text-light-ink dark:text-dark-ink hover:bg-light-lavender/50 dark:hover:bg-dark-lavender/50 transition-colors duration-state-change"
            >
              <span>{item.q}</span>
              <span
                className={`material-symbols-outlined text-[22px] text-primary shrink-0 transition-transform duration-state-change ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
            {isOpen && (
              <div className="px-gutter-lg pb-gutter-lg pt-gutter-xs font-body text-body-md text-light-text-muted dark:text-dark-text-muted border-t border-light-border/60 dark:border-dark-border/60">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
