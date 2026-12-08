"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

type Detector = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type DetectorConstructor = new (options: { formats: string[] }) => Detector;

export function QrScanner() {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const frame = useRef<number | null>(null);
  const generation = useRef(0);
  const [active, setActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  function stop() {
    generation.current++;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setActive(false);
    setStarting(false);
  }

  useEffect(() => () => {
    generation.current++;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    stream.current?.getTracks().forEach((track) => track.stop());
  }, []);

  async function start() {
    setError("");
    setResult("");
    const BarcodeDetector = (window as unknown as { BarcodeDetector?: DetectorConstructor }).BarcodeDetector;
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Kamera əlçatan deyil. HTTPS bağlantısından və ya telefonun kamera tətbiqindən istifadə edin.");
      return;
    }
    const current = ++generation.current;
    setStarting(true);
    try {
      const detector = BarcodeDetector ? new BarcodeDetector({ formats: ["qr_code"] }) : null;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true });
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      if (current !== generation.current) { media.getTracks().forEach((track) => track.stop()); return; }
      stream.current = media;
      if (!video.current) { media.getTracks().forEach((track) => track.stop()); return; }
      video.current.srcObject = media;
      await video.current.play();
      setActive(true);
      const scan = async () => {
        if (current !== generation.current || !video.current) return;
        try {
          let codes: { rawValue: string }[] = [];
          if (detector) codes = await detector.detect(video.current);
          else if (context && video.current.videoWidth && video.current.videoHeight) {
            canvas.width = video.current.videoWidth;
            canvas.height = video.current.videoHeight;
            context.drawImage(video.current, 0, 0, canvas.width, canvas.height);
            const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
            const decoded = jsQR(pixels.data, pixels.width, pixels.height);
            if (decoded) codes = [{ rawValue: decoded.data }];
          }
          if (current !== generation.current) return;
          if (codes[0]?.rawValue) { setResult(codes[0].rawValue); stop(); return; }
        } catch { /* Wait for the next frame while the camera starts. */ }
        if (current === generation.current) frame.current = requestAnimationFrame(scan);
      };
      frame.current = requestAnimationFrame(scan);
    } catch {
      stop();
      setError("Kamera açıla bilmədi. Kamera icazəsini və bağlantınızı yoxlayın. Kameradan istifadə üçün HTTPS və ya localhost lazımdır.");
    } finally {
      if (current === generation.current) setStarting(false);
    }
  }

  let link: string | null = null;
  try { const url = new URL(result); if (["https:", "http:"].includes(url.protocol)) link = url.href; } catch { /* Plain text QR code. */ }

  return (
    <section className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
      <h2 className="font-headline text-headline-md">QR kodu oxudun</h2>
      <p className="font-body text-body-md text-light-text-muted dark:text-dark-text-muted">Kameranı açın və QR kodu kameraya göstərin.</p>
      <video ref={video} playsInline muted aria-label="QR oxuma kamerası" className={`w-full rounded-lg bg-black ${active ? "block" : "hidden"}`} />
      <button type="button" disabled={starting} onClick={active ? stop : start} className="min-h-[48px] px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-lg disabled:opacity-60">
        {starting ? "Kamera açılır..." : active ? "Kameranı bağla" : "Kameranı aç"}
      </button>
      {error && <p role="alert" className="text-light-error dark:text-dark-error">{error}</p>}
      {result && <div aria-live="polite" className="flex flex-col gap-gutter-sm"><p className="font-label">Oxunan məlumat:</p><p className="break-all">{result}</p>{link && <a href={link} target="_blank" rel="noopener noreferrer" className="text-primary underline">Keçidi aç</a>}</div>}
    </section>
  );
}
