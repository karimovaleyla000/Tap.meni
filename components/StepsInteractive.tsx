"use client";

import { useState } from "react";
import Link from "next/link";

interface StepItem {
  title: string;
  description: string;
  detail: string;
  actionLabel: string;
  actionHref: string;
}

const STEP_ICONS = ["qr_code_2", "photo_camera", "chat_bubble"];

const STEP_DETAILS: StepItem[] = [
  {
    title: "Etiketi yapışdırın",
    description:
      "Əşyanızı əlavə edin, QR kodu PNG kimi yükləyin, çap edib yapışdırın.",
    detail:
      "Paneldə maksimum 10 əşya (ev heyvanı, açar, çanta, pul qabı, telefon/qulaqlıq və ya sənəd qovluğu) yarada bilərsiniz. Hər biri üçün 1000×1120 px keyfiyyətli ağ-qara QR etiket hazır olur.",
    actionLabel: "İndi başla",
    actionHref: "/login",
  },
  {
    title: "Tapan oxudur",
    description:
      "Tapan şəxs telefon kamerası ilə kodu oxudur. Tətbiq yükləməyə ehtiyac yoxdur.",
    detail:
      "Kameranı QR koda tutanda birbaşa veb səhifə açılır. İtirilib rejimi aktivdirsə, qırmızı xəbərdarlıq bloku, mükafat qeydi və əşya haqqında məlumat görünür. Nömrəniz yalnız siz icazə versəniz göstərilir.",
    actionLabel: "Tapan ekranına bax (Nümunə)",
    actionHref: "/demo",
  },
  {
    title: "Sizə xəbər gəlir",
    description:
      "Məkan paylaşımı və gizli çat vasitəsilə əşyanızı tez geri alın.",
    detail:
      "Tapan hazır mesajlardan birini seçib və ya öz mətnini yazıb göndərir, istəsə GPS məkanını da əlavə edir. Hər iki tərəf gizli keçidlə sayt daxilində təhlükəsiz yazışır.",
    actionLabel: "Nümunəni yoxla",
    actionHref: "/demo",
  },
];

export function StepsInteractive() {
  const [selected, setSelected] = useState<number>(0);
  const current = STEP_DETAILS[selected];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        {STEP_DETAILS.map((step, idx) => {
          const isSelected = selected === idx;
          return (
            <button
              key={step.title}
              type="button"
              onClick={() => setSelected(idx)}
              aria-expanded={isSelected}
              className={`text-left bg-light-surface dark:bg-dark-surface rounded-lg p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-md transition-all duration-state-change ${
                isSelected
                  ? "border-2 border-primary ring-2 ring-orange-bright/20"
                  : "border border-light-border dark:border-dark-border hover:border-orange-bright"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-12 h-12 rounded-md bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    {STEP_ICONS[idx]}
                  </span>
                </div>
                <span className="font-headline text-headline-md text-orange-bright">
                  0{idx + 1}
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
                {step.title}
              </h3>
              <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
                {step.description}
              </p>
              <span className="mt-auto inline-flex items-center gap-gutter-xs font-label text-label-sm text-primary">
                <span>{isSelected ? "Açıqdır" : "Ətraflı bax"}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {isSelected ? "expand_less" : "expand_more"}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Seçilmiş addımın ətraflı izahı */}
      <div className="bg-light-lavender/70 dark:bg-dark-lavender/70 border border-light-border dark:border-dark-border rounded-xl p-gutter-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-primary">
            Addım 0{selected + 1} — {current.title}
          </span>
          <p className="font-body text-body-md text-light-ink dark:text-dark-ink">
            {current.detail}
          </p>
        </div>
        <Link
          href={current.actionHref}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm shrink-0 transition-colors duration-state-change"
        >
          <span>{current.actionLabel}</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </div>
    </div>
  );
}
