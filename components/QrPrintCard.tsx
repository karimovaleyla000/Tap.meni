"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { regenerateCode } from "@/lib/actions/items";
import { messages } from "@/lib/i18n";

interface QrPrintCardProps {
  itemId: string;
  itemName: string;
  initialCode: string;
  onCodeChange?: (code: string) => void;
}

export function QrPrintCard({
  itemId,
  itemName,
  initialCode,
  onCodeChange,
}: QrPrintCardProps) {
  const [code, setCode] = useState(initialCode);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [origin, setOrigin] = useState<string>("");
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const targetUrl = origin ? `${origin}/t/${code}` : `/t/${code}`;

  useEffect(() => {
    if (!origin) return;
    QRCode.toDataURL(targetUrl, {
      width: 320,
      margin: 2,
      color: { dark: "#000000", light: "#FFFFFF" },
      errorCorrectionLevel: "M",
    }).then(setQrDataUrl);
  }, [origin, targetUrl]);

  async function handleDownloadPng() {
    if (!origin) return;
    const size = 1000;
    const qrCanvas = document.createElement("canvas");
    await QRCode.toCanvas(qrCanvas, targetUrl, {
      width: 720,
      margin: 2,
      color: { dark: "#000000", light: "#FFFFFF" },
      errorCorrectionLevel: "M",
    });

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = 1120;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Ağ fon
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Üst başlıq: Tap Məni
    ctx.fillStyle = "#000000";
    ctx.font = "bold 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(messages.itemDetail.qrHeader, size / 2, 100);

    // QR kod mərkəzdə
    ctx.drawImage(qrCanvas, (size - 720) / 2, 150, 720, 720);

    // Alt mətn: Tapmısınız? Oxudun
    ctx.font = "600 40px sans-serif";
    ctx.fillText(messages.itemDetail.qrFooter, size / 2, 970);

    const safeName =
      itemName
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/(^-|-$)/g, "") || "etiket";

    const link = document.createElement("a");
    link.download = `tap-meni-${safeName}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  async function handleDownloadSheet() {
    if (!origin) return;
    const qr = document.createElement("canvas");
    await QRCode.toCanvas(qr, targetUrl, { width: 520, margin: 2, color: { dark: "#000000", light: "#FFFFFF" } });
    const sheet = document.createElement("canvas");
    sheet.width = 2480; sheet.height = 3508;
    const ctx = sheet.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "white"; ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.fillStyle = "black"; ctx.textAlign = "center"; ctx.font = "bold 54px sans-serif";
    for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) {
      const x = 260 + col * 1240; const y = 160 + row * 1100;
      ctx.fillText("Tap Məni", x + 370, y + 75);
      ctx.drawImage(qr, x + 110, y + 120, 520, 520);
      ctx.font = "40px sans-serif"; ctx.fillText("Tapmısınız? Oxudun", x + 370, y + 710); ctx.font = "bold 54px sans-serif";
    }
    const a = document.createElement("a"); a.href = sheet.toDataURL("image/png"); a.download = "tap-meni-a4-etiketler.png"; a.click();
  }

  async function handleRegenerate() {
    if (!window.confirm(messages.itemDetail.regenerateConfirm)) {
      return;
    }
    setRegenerating(true);
    setError(null);
    const res = await regenerateCode(itemId);
    if (res?.error) {
      setError(res.error);
    } else if (res?.code) {
      setCode(res.code);
      onCodeChange?.(res.code);
    }
    setRegenerating(false);
  }

  return (
    <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col items-center gap-gutter-lg">
      {/* Çap etiketi həmişə ağ fonda qara qalır */}
      <div className="bg-white border border-light-border rounded-lg p-gutter-lg flex flex-col items-center gap-gutter-sm">
        <span className="font-headline text-headline-md text-[#1F1A2E]">
          {messages.itemDetail.qrHeader}
        </span>
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`${itemName} üçün QR kod`}
            width={180}
            height={180}
            className="w-[180px] h-[180px]"
          />
        ) : (
          <div className="w-[180px] h-[180px] bg-gray-100 rounded-md animate-pulse" />
        )}
        <span className="font-label text-label-sm text-[#1F1A2E]">
          {messages.itemDetail.qrFooter}
        </span>
      </div>

      <div className="w-full flex flex-col gap-gutter-sm">
        <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">Etiketi PNG kimi yükləyin, ağ fonda çap edin və əşyaya yapışdırın. Sonra başqa cihazın kamerası ilə oxudaraq yoxlayın.</p>
        <button type="button" onClick={handleDownloadSheet} className="w-full min-h-[48px] px-gutter-lg rounded-md border border-light-border dark:border-dark-border font-label">6 etiketli A4 şəkli yüklə</button>
        <button
          type="button"
          onClick={handleDownloadPng}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            download
          </span>
          <span>{messages.itemDetail.downloadPng}</span>
        </button>

        <button
          type="button"
          disabled={regenerating}
          onClick={handleRegenerate}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-xl rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink hover:bg-light-lavender dark:hover:bg-dark-lavender font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            refresh
          </span>
          <span>
            {regenerating ? messages.common.loading : messages.itemDetail.regenerateQr}
          </span>
        </button>

        <Link
          href={`/t/${code}`}
          target="_blank"
          className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[44px] font-label text-label-sm text-primary hover:underline"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            open_in_new
          </span>
          <span>{messages.itemDetail.previewFinder}</span>
        </Link>
      </div>

      {error && (
        <p className="font-label text-label-sm text-light-error dark:text-dark-error">
          {error}
        </p>
      )}
    </section>
  );
}
