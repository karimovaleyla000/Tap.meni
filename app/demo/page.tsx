"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { messages } from "@/lib/i18n";
import { QrScanner } from "@/components/QrScanner";

type DemoTab = "finder" | "chat" | "owner";

interface DemoMsg {
  id: string;
  sender: "finder" | "owner";
  body: string;
  time: string;
  hasLocation?: boolean;
}

interface DemoItem {
  id: string;
  name: string;
  icon: string;
  scans: number;
  active: boolean;
  lost: boolean;
}

export default function DemoPage() {
  const [tab, setTab] = useState<DemoTab>("finder");

  // Live shared state between Owner Panel and Finder Screen
  const [isActive, setIsActive] = useState(true);
  const [isLost, setIsLost] = useState(true);
  const [showPhone, setShowPhone] = useState(true);
  const [rewardNote, setRewardNote] = useState("100 AZN");
  const [items, setItems] = useState<DemoItem[]>([
    { id: "1", name: "Toplan", icon: "pets", scans: 14, active: true, lost: true },
    { id: "2", name: "Ev açarları", icon: "key", scans: 3, active: true, lost: false },
    { id: "3", name: "Səyahət çantası", icon: "backpack", scans: 0, active: false, lost: false },
  ]);
  const [newItemName, setNewItemName] = useState("");

  // Finder state
  const [finderName, setFinderName] = useState("");
  const [finderBody, setFinderBody] = useState("");
  const [locationAdded, setLocationAdded] = useState(false);
  const [finderError, setFinderError] = useState<string | null>(null);

  // Chat state
  const [chatMessages, setChatMessages] = useState<DemoMsg[]>([
    {
      id: "1",
      sender: "finder",
      body: "Salam! Toplanı Nəsimi parkının girişində tapdım, indi mənim yanımdadır.",
      time: "14:18",
      hasLocation: true,
    },
    {
      id: "2",
      sender: "owner",
      body: "Çox sağ olun! 10 dəqiqəyə parkın girişində olacağam.",
      time: "14:20",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatClosed, setChatClosed] = useState(false);
  const [copied, setCopied] = useState(false);

  // QR preview state
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    const target = `${window.location.origin}/demo`;
    QRCode.toDataURL(target, {
      width: 240,
      margin: 2,
      color: { dark: "#000000", light: "#FFFFFF" },
    }).then(setQrUrl);
  }, []);

  function handleFinderSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!finderBody.trim()) {
      setFinderError(messages.finder.emptyMessage);
      return;
    }
    setFinderError(null);
    const now = new Date().toLocaleTimeString("az-AZ", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setChatMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        sender: "finder",
        body: finderName.trim()
          ? `${finderName.trim()}: ${finderBody.trim()}`
          : finderBody.trim(),
        time: now,
        hasLocation: locationAdded,
      },
    ]);
    setFinderBody("");
    setTab("chat");
  }

  function handleChatSend(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || chatClosed) return;
    const now = new Date().toLocaleTimeString("az-AZ", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setChatMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        sender: "finder",
        body: chatInput.trim(),
        time: now,
      },
    ]);
    setChatInput("");
  }

  function handleAddDemoItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newItemName.trim() || items.length >= 10) return;
    setItems((prev) => [
      {
        id: String(Date.now()),
        name: newItemName.trim(),
        icon: "wallet",
        scans: 0,
        active: true,
        lost: false,
      },
      ...prev,
    ]);
    setNewItemName("");
  }

  async function handleDownloadDemoPng() {
    const target = `${window.location.origin}/demo`;
    const qrCanvas = document.createElement("canvas");
    await QRCode.toCanvas(qrCanvas, target, {
      width: 720,
      margin: 2,
      color: { dark: "#000000", light: "#FFFFFF" },
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 1120;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 1000, 1120);
    ctx.fillStyle = "#000000";
    ctx.font = "bold 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Tap Məni", 500, 100);
    ctx.drawImage(qrCanvas, 140, 150, 720, 720);
    ctx.font = "600 40px sans-serif";
    ctx.fillText("Tapmısınız? Oxudun", 500, 970);

    const link = document.createElement("a");
    link.download = "tap-meni-numune-toplan.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="min-h-screen w-full max-w-[540px] mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
      <header className="flex items-center justify-between gap-gutter-md">
        <Logo href="/" />
        <div className="flex items-center gap-gutter-sm">
          <ThemeToggle />
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-ink dark:text-dark-ink font-label text-label-sm"
          >
            Ana səhifə
          </Link>
        </div>
      </header>

      {/* Demo Banner */}
      <div className="bg-light-lavender dark:bg-dark-lavender border border-light-border dark:border-dark-border rounded-xl p-gutter-md flex flex-col gap-gutter-xs">
        <div className="flex items-center gap-gutter-xs text-primary font-label text-label-sm">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            science
          </span>
          <span>İnteraktiv Nümunə (Demo) Rejimi</span>
        </div>
        <p className="font-body text-label-sm text-light-text-muted dark:text-dark-text-muted">
          Sahib panelindəki dəyişikliklər (İtirilib rejimi, Etiket aktivliyi) dərhal Tapan ekranında əks olunur!
        </p>
      </div>

      <QrScanner />

      {/* Tab Switcher */}
      <div className="grid grid-cols-3 gap-gutter-xs bg-light-surface dark:bg-dark-surface p-gutter-xs rounded-lg border border-light-border dark:border-dark-border">
        {[
          { id: "finder" as const, label: "1. Tapan ekranı" },
          { id: "chat" as const, label: "2. Gizli çat" },
          { id: "owner" as const, label: "3. Sahib paneli" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[44px] px-gutter-xs rounded-md font-label text-label-sm transition-colors duration-state-change ${
              tab === t.id
                ? "bg-primary text-on-primary"
                : "text-light-text-muted dark:text-dark-text-muted hover:text-light-ink dark:hover:text-dark-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: FINDER */}
      {tab === "finder" && (
        <main className="flex flex-col gap-gutter-lg pb-gutter-xl">
          {!isActive ? (
            <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col items-center text-center gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-light-lavender dark:bg-dark-lavender text-light-text-muted flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                  qr_code_2
                </span>
              </div>
              <h1 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
                {messages.finder.inactive}
              </h1>
              <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
                Sahib panelindən etiketi söndürdüyünüz üçün bu ekran görünür.
              </p>
            </section>
          ) : (
            <>
              {isLost && (
                <section className="bg-light-error/10 dark:bg-dark-error/10 border-2 border-light-error dark:border-dark-error rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="inline-flex items-center gap-gutter-xs text-light-error dark:text-dark-error">
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                        warning
                      </span>
                      <h1 className="font-headline text-headline-md">
                        {messages.finder.lostBanner}
                      </h1>
                    </div>
                    <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
                      06.12.2026
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-text dark:text-dark-text">
                    Nəsimi parkı ətrafında itib. Çox mehribandır, adıyla çağıranda yaxınlaşır.
                  </p>
                  {rewardNote && (
                    <div className="inline-flex items-center gap-gutter-xs self-start bg-light-surface dark:bg-dark-surface border border-light-error/30 rounded-md px-gutter-md py-gutter-xs">
                      <span className="material-symbols-outlined text-[18px] text-light-error dark:text-dark-error" aria-hidden="true">
                        redeem
                      </span>
                      <span className="font-label text-label-sm text-light-error dark:text-dark-error">
                        Mükafat: {rewardNote}
                      </span>
                    </div>
                  )}
                </section>
              )}

              <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg p-gutter-lg shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <div className="w-10 h-10 rounded-md bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                      pets
                    </span>
                  </div>
                  <div>
                    <h2 className="font-headline text-headline-lg text-light-ink dark:text-dark-ink">
                      Toplan
                    </h2>
                    <p className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
                      Sahibi: Aysel M.
                    </p>
                  </div>
                </div>
                <p className="font-body text-body-md text-light-text dark:text-dark-text">
                  Qızılı tüklü itdir, boynunda narıncı xalta var.
                </p>
                <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-border dark:border-dark-border font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
                  <div>Cins: Qızılı retriver</div>
                  <div>Rəng: Qızılı</div>
                  <div>Yaş: 2 yaş</div>
                  <div>Xarakter: Mehriban</div>
                </div>
              </section>

              <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-lg">
                <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
                  {messages.finder.contactTitle}
                </h2>

                <div className="flex flex-wrap gap-gutter-sm">
                  {messages.finder.quickMessages.map((msg) => (
                    <button
                      key={msg}
                      type="button"
                      onClick={() => setFinderBody(msg)}
                      className="min-h-[44px] px-gutter-md py-gutter-xs rounded-full bg-light-lavender dark:bg-dark-lavender text-light-on-lavender dark:text-dark-on-lavender font-label text-label-sm text-left"
                    >
                      {msg}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleFinderSubmit} className="flex flex-col gap-gutter-md">
                  <input
                    type="text"
                    value={finderName}
                    onChange={(e) => setFinderName(e.target.value)}
                    placeholder="Adınız (istəyə bağlı)"
                    className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border font-body text-body-md"
                  />
                  <textarea
                    rows={3}
                    value={finderBody}
                    onChange={(e) => setFinderBody(e.target.value)}
                    placeholder="Mesajınız..."
                    className="w-full p-gutter-lg rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border font-body text-body-md"
                  />
                  <button
                    type="button"
                    onClick={() => setLocationAdded((v) => !v)}
                    className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-lg rounded-md bg-light-lavender dark:bg-dark-lavender text-light-ink dark:text-dark-ink font-label text-label-sm"
                  >
                    <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                      my_location
                    </span>
                    <span>
                      {locationAdded
                        ? "Məkan əlavə edildi ✓"
                        : messages.finder.shareLocation}
                    </span>
                  </button>

                  {finderError && (
                    <p className="font-label text-label-sm text-light-error dark:text-dark-error">
                      {finderError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg"
                  >
                    <span>{messages.finder.send} (Nümunə çata keç)</span>
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      send
                    </span>
                  </button>
                </form>

                {showPhone && (
                  <div className="grid grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-border dark:border-dark-border">
                    <a
                      href="tel:+994501234567"
                      className="inline-flex items-center justify-center gap-gutter-xs min-h-[52px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink font-label text-label-lg"
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        call
                      </span>
                      <span>{messages.finder.call}</span>
                    </a>
                    <a
                      href="https://wa.me/994501234567"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-gutter-xs min-h-[52px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border-2 border-light-ink dark:border-dark-ink text-light-ink dark:text-dark-ink font-label text-label-lg"
                    >
                      <span className="material-symbols-outlined text-[20px] text-light-success dark:text-dark-success" aria-hidden="true">
                        chat
                      </span>
                      <span>{messages.finder.whatsapp}</span>
                    </a>
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      )}

      {/* TAB 2: CHAT */}
      {tab === "chat" && (
        <main className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl overflow-hidden shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col">
          <div className="border-b border-light-border dark:border-dark-border px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
                Toplan • Gizli Çat
              </h2>
              <span className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
                Sahibi: Aysel M.
              </span>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="min-h-[40px] px-gutter-md rounded-md bg-light-lavender dark:bg-dark-lavender font-label text-label-sm text-light-ink dark:text-dark-ink"
              >
                {copied ? "Kopyalandı ✓" : "Keçidi kopyala"}
              </button>
              <button
                type="button"
                onClick={() => setChatClosed((c) => !c)}
                className="min-h-[40px] px-gutter-md rounded-md border border-light-border dark:border-dark-border font-label text-label-sm text-light-ink dark:text-dark-ink"
              >
                {chatClosed ? "Yenidən aç" : "Bağla"}
              </button>
            </div>
          </div>

          <div className="p-gutter-lg flex flex-col gap-gutter-md min-h-[280px]">
            {chatMessages.map((m) => {
              const isMine = m.sender === "finder";
              return (
                <div key={m.id} className="flex flex-col gap-gutter-xs">
                  <div
                    className={`max-w-[82%] rounded-lg p-gutter-md flex flex-col gap-gutter-xs ${
                      isMine
                        ? "self-end bg-primary text-on-primary rounded-tr-sm"
                        : "self-start bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border rounded-tl-sm"
                    }`}
                  >
                    <p className="font-body text-body-md">{m.body}</p>
                    <span className="font-label text-label-sm opacity-80 self-end">
                      {m.time}
                    </span>
                  </div>
                  {m.hasLocation && (
                    <span className="self-end font-label text-label-sm bg-light-lavender dark:bg-dark-lavender px-gutter-md py-gutter-xs rounded-md text-light-ink dark:text-dark-ink">
                      📍 Məkan paylaşılıb • Nəsimi parkı
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="border-t border-light-border dark:border-dark-border p-gutter-md">
            {chatClosed ? (
              <p className="text-center font-label text-label-sm text-light-text-muted py-gutter-sm">
                {messages.chat.closedBanner}
              </p>
            ) : (
              <form onSubmit={handleChatSend} className="flex items-center gap-gutter-sm">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Mesaj yazın..."
                  className="flex-1 min-h-[48px] px-gutter-md rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border font-body text-body-md"
                />
                <button
                  type="submit"
                  className="min-w-[48px] min-h-[48px] rounded-md bg-primary text-on-primary flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    send
                  </span>
                </button>
              </form>
            )}
          </div>
        </main>
      )}

      {/* TAB 3: OWNER PANEL & QR */}
      {tab === "owner" && (
        <main className="flex flex-col gap-gutter-lg pb-gutter-xl">
          {/* Live Controls affecting Tab 1 */}
          <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
              Toplan — Canlı İdarəetmə
            </h2>
            <label className="flex items-center justify-between gap-gutter-md min-h-[44px] cursor-pointer">
              <span className="font-body text-body-md">QR etiket aktivdir</span>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-5 h-5 rounded-sm text-primary"
              />
            </label>
            <label className="flex items-center justify-between gap-gutter-md min-h-[44px] cursor-pointer">
              <span className="font-body text-body-md text-light-error dark:text-dark-error">
                İtirilib rejimi
              </span>
              <input
                type="checkbox"
                checked={isLost}
                onChange={(e) => setIsLost(e.target.checked)}
                className="w-5 h-5 rounded-sm text-light-error"
              />
            </label>
            <label className="flex items-center justify-between gap-gutter-md min-h-[44px] cursor-pointer">
              <span className="font-body text-body-md">Zəng və WhatsApp görünür</span>
              <input
                type="checkbox"
                checked={showPhone}
                onChange={(e) => setShowPhone(e.target.checked)}
                className="w-5 h-5 rounded-sm text-primary"
              />
            </label>
            {isLost && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm">Mükafat qeydi</span>
                <input
                  type="text"
                  value={rewardNote}
                  onChange={(e) => setRewardNote(e.target.value)}
                  className="w-full min-h-[44px] px-gutter-md rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border font-body text-body-md"
                />
              </label>
            )}
          </section>

          {/* QR Download */}
          <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(46,26,94,0.08)] flex flex-col items-center gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink self-start">
              Nümunə QR Etiket (Çap üçün)
            </h2>
            <div className="bg-white border border-light-border rounded-lg p-gutter-lg flex flex-col items-center gap-gutter-sm">
              <span className="font-headline text-headline-md text-[#1F1A2E]">
                Tap Məni
              </span>
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt="Nümunə QR"
                  width={160}
                  height={160}
                  className="w-[160px] h-[160px]"
                />
              )}
              <span className="font-label text-label-sm text-[#1F1A2E]">
                Tapmısınız? Oxudun
              </span>
            </div>
            <button
              type="button"
              onClick={handleDownloadDemoPng}
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                download
              </span>
              <span>PNG yüklə (1000×1120 px)</span>
            </button>
            <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">QR kodu yükləyin, ağ kağızda çap edin və əşyaya yapışdırın. Etiketi çap etdikdən sonra başqa cihazın kamerası ilə yoxlayın. Bu nümunə kod demo səhifəsinə aparır.</p>
            {isLost && <button type="button" onClick={() => setIsLost(false)} className="w-full min-h-[48px] rounded-md border border-light-border dark:border-dark-border font-label">Əşya tapıldı</button>}
          </section>

          {/* Add Demo Item + 10 item limit test */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
                Sahibin Əşyaları ({items.length}/10)
              </h2>
            </div>

            {items.length >= 10 ? (
              <p className="font-label text-label-sm text-light-error dark:text-dark-error bg-light-error/10 p-gutter-md rounded-md">
                {messages.dashboard.limitReached}
              </p>
            ) : (
              <form onSubmit={handleAddDemoItem} className="flex gap-gutter-sm">
                <input
                  type="text"
                  maxLength={50}
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Yeni əşya adı (məs: Pulqabı)"
                  className="flex-1 min-h-[48px] px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border font-body text-body-md"
                />
                <button
                  type="submit"
                  className="min-h-[48px] px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-sm"
                >
                  Əlavə et
                </button>
              </form>
            )}

            {items.map((item) => (
              <div
                key={item.id}
                className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md">
                  <div className="w-12 h-12 rounded-md bg-light-lavender dark:bg-dark-lavender text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      {item.icon}
                    </span>
                  </div>
                  <div>
                    <span className="font-headline text-headline-md text-light-ink dark:text-dark-ink">
                      {item.name}
                    </span>
                    <p className="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">
                      {item.scans} skan •{" "}
                      {!item.active
                        ? "Söndürülüb"
                        : item.lost
                        ? "İtirilib aktiv"
                        : "Aktiv"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </section>
        </main>
      )}
    </div>
  );
}
