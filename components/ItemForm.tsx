"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createItem, updateItem } from "@/lib/actions/items";
import { ITEM_TYPE_META } from "@/lib/item-icons";
import { messages } from "@/lib/i18n";
import type { Item, ItemType } from "@/lib/types";

const ITEM_TYPES: ItemType[] = [
  "pet",
  "key",
  "bag",
  "wallet",
  "electronics",
  "documents",
  "bicycle", "laptop", "stroller", "other",
];

// Şəkli brauzerdə kiçildir və EXIF/GPS məlumatlarını silir
async function compressAndStripExif(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1200;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const targetMime =
        file.type === "image/png" ? "image/png" : "image/jpeg";
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name, {
              type: targetMime,
              lastModified: Date.now(),
            })
          );
        },
        targetMime,
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

interface ItemFormProps {
  initialItem?: Item;
  initialPhotoUrl?: string | null;
  onSaved?: () => void;
}

export function ItemForm({
  initialItem,
  initialPhotoUrl,
  onSaved,
}: ItemFormProps) {
  const router = useRouter();
  const [type, setType] = useState<ItemType>(initialItem?.type || "pet");
  const [name, setName] = useState(initialItem?.name || "");
  const [note, setNote] = useState(initialItem?.note || "");
  const [phone, setPhone] = useState(initialItem?.phone || "");
  const [showCall, setShowCall] = useState(initialItem?.show_call || false);
  const [showWhatsapp, setShowWhatsapp] = useState(
    initialItem?.show_whatsapp || false
  );
  const [breed, setBreed] = useState(initialItem?.breed || "");
  const [color, setColor] = useState(initialItem?.color || "");
  const [ageText, setAgeText] = useState(initialItem?.age_text || "");
  const [temperament, setTemperament] = useState(
    initialItem?.temperament || ""
  );

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    initialPhotoUrl || null
  );
  const [removePhoto, setRemovePhoto] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError(messages.itemForm.photoHint);
      return;
    }

    setError(null);
    const cleanFile = await compressAndStripExif(file);
    setPhotoFile(cleanFile);
    setRemovePhoto(false);
    setPhotoPreview(URL.createObjectURL(cleanFile));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.set("type", type);
    formData.set("name", name);
    formData.set("note", note);
    formData.set("phone", phone);
    formData.set("showCall", String(showCall));
    formData.set("showWhatsapp", String(showWhatsapp));
    formData.set("breed", breed);
    formData.set("color", color);
    formData.set("ageText", ageText);
    formData.set("temperament", temperament);
    formData.set("removePhoto", String(removePhoto));
    if (photoFile) {
      formData.set("photo", photoFile);
    }

    if (initialItem) {
      const res = await updateItem(initialItem.id, formData);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
        return;
      }
      setLoading(false);
      router.refresh();
      onSaved?.();
    } else {
      const res = await createItem(formData);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
        return;
      }
      if (res?.id) {
        router.push(`/dashboard/items/${res.id}`);
      }
    }
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* 6 Type Cards */}
      <section aria-labelledby="type-label" className="flex flex-col gap-gutter-md">
        <h2
          id="type-label"
          className="font-headline text-headline-md text-light-ink dark:text-dark-ink"
        >
          {messages.itemForm.chooseType}
        </h2>

        <div className="grid grid-cols-2 gap-gutter-md" role="radiogroup" aria-label="Əşya növü">
          {ITEM_TYPES.map((t) => {
            const meta = ITEM_TYPE_META[t];
            const selected = type === t;
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setType(t)}
                className={`bg-light-surface dark:bg-dark-surface rounded-lg p-gutter-md flex flex-col items-center gap-gutter-sm text-center min-h-[96px] justify-center transition-colors duration-state-change ${
                  selected
                    ? "border-2 border-primary shadow-[0_8px_24px_rgba(46,26,94,0.08)]"
                    : "border border-light-border dark:border-dark-border hover:border-orange-bright"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-md bg-light-lavender dark:bg-dark-lavender flex items-center justify-center ${
                    selected
                      ? "text-primary"
                      : "text-light-ink dark:text-dark-ink"
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    {meta.icon}
                  </span>
                </div>
                <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-lg"
      >
        <label className="flex flex-col gap-gutter-xs w-full">
          <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
            {messages.itemForm.nameLabel} *
          </span>
          <input
            type="text"
            required
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={messages.itemForm.namePlaceholder}
            className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright focus:ring-2 focus:ring-orange-bright/20"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs w-full">
          <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
            {messages.itemForm.noteLabel}
          </span>
          <textarea
            rows={3}
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={messages.itemForm.notePlaceholder}
            className="w-full p-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright focus:ring-2 focus:ring-orange-bright/20"
          />
        </label>

        {/* Photo Upload */}
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
            {messages.itemForm.photoLabel}
          </span>
          {photoPreview ? (
            <div className="relative rounded-lg overflow-hidden border border-light-border dark:border-dark-border">
              <img
                src={photoPreview}
                alt="Əşya şəkli"
                className="w-full h-48 object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setPhotoFile(null);
                  setPhotoPreview(null);
                  setRemovePhoto(true);
                }}
                className="absolute top-2 right-2 min-h-[36px] px-gutter-md rounded-md bg-light-error text-on-primary font-label text-label-sm shadow"
              >
                {messages.itemForm.photoRemove}
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-gutter-sm p-gutter-xl rounded-lg border-2 border-dashed border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background cursor-pointer hover:border-orange-bright min-h-[120px]">
              <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">
                add_a_photo
              </span>
              <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                {messages.itemForm.photoUpload}
              </span>
              <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted text-center">
                {messages.itemForm.photoHint}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {/* Phone & Toggles */}
        <div className="flex flex-col gap-gutter-md pt-gutter-sm border-t border-light-border dark:border-dark-border">
          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
              {messages.itemForm.phoneLabel}
            </span>
            <input
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={messages.itemForm.phonePlaceholder}
              className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright focus:ring-2 focus:ring-orange-bright/20"
            />
          </label>

          <label className="flex items-center justify-between gap-gutter-md min-h-[44px] cursor-pointer">
            <span className="font-body text-body-md text-light-ink dark:text-dark-ink">
              {messages.itemForm.allowCall}
            </span>
            <input
              type="checkbox"
              checked={showCall}
              onChange={(e) => setShowCall(e.target.checked)}
              className="w-5 h-5 rounded-sm border-light-border dark:border-dark-border text-primary focus:ring-orange-bright"
            />
          </label>

          <label className="flex items-center justify-between gap-gutter-md min-h-[44px] cursor-pointer">
            <span className="font-body text-body-md text-light-ink dark:text-dark-ink">
              {messages.itemForm.allowWhatsapp}
            </span>
            <input
              type="checkbox"
              checked={showWhatsapp}
              onChange={(e) => setShowWhatsapp(e.target.checked)}
              className="w-5 h-5 rounded-sm border-light-border dark:border-dark-border text-primary focus:ring-orange-bright"
            />
          </label>

          {(showCall || showWhatsapp) && (
            <p className="font-label text-label-sm text-primary bg-light-lavender dark:bg-dark-lavender rounded-md px-gutter-md py-gutter-sm">
              {messages.itemForm.phoneWarning}
            </p>
          )}
        </div>

        {/* Extra Pet Fields */}
        {type === "pet" && (
          <div className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-border dark:border-dark-border">
            <h3 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
              {messages.itemForm.petSection}
            </h3>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                  {messages.itemForm.breed}
                </span>
                <input
                  type="text"
                  maxLength={40}
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  placeholder="Məs: Qızılı retriver"
                  className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                  {messages.itemForm.color}
                </span>
                <input
                  type="text"
                  maxLength={40}
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Qızılı"
                  className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                  {messages.itemForm.age}
                </span>
                <input
                  type="text"
                  maxLength={20}
                  value={ageText}
                  onChange={(e) => setAgeText(e.target.value)}
                  placeholder={messages.itemForm.agePlaceholder}
                  className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-ink dark:text-dark-ink">
                  {messages.itemForm.temperament}
                </span>
                <input
                  type="text"
                  maxLength={200}
                  value={temperament}
                  onChange={(e) => setTemperament(e.target.value)}
                  placeholder="Mehriban"
                  className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text placeholder:text-light-text-muted font-body text-body-md focus:outline-none focus:border-orange-bright"
                />
              </label>
            </div>
          </div>
        )}

        {error && (
          <p className="font-label text-label-sm text-light-error dark:text-dark-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
        >
          <span>{loading ? messages.common.saving : messages.common.save}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            check
          </span>
        </button>
      </form>
    </div>
  );
}
