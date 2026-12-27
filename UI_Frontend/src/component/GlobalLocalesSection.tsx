import React, { useEffect, useMemo, useRef, useState } from "react";
import "./GlobalLocalesSection.css";

export interface LocaleItem {
  id: string;
  name: string;
  flag: string;
  langCode: string;
  sampleLabel: string;
  sampleText: string;
}

const LOCALES: LocaleItem[] = [
  { id: "bg", name: "Bulgarian", flag: "🇧🇬", langCode: "bg-BG", sampleLabel: "Sofia voice sample", sampleText: "Естествен глас с ниска латентност." },
  { id: "cs", name: "Czech", flag: "🇨🇿", langCode: "cs-CZ", sampleLabel: "Prague voice sample", sampleText: "Přirozený hlas s nízkou odezvou." },
  { id: "da", name: "Danish", flag: "🇩🇰", langCode: "da-DK", sampleLabel: "Copenhagen voice sample", sampleText: "Klar og naturlig stemme i realtid." },
  { id: "nl", name: "Dutch", flag: "🇳🇱", langCode: "nl-NL", sampleLabel: "Amsterdam voice sample", sampleText: "Natuurlijke spraak met lage latentie." },
  { id: "fi", name: "Finnish", flag: "🇫🇮", langCode: "fi-FI", sampleLabel: "Helsinki voice sample", sampleText: "Luonnollinen puhe pienellä viiveellä." },
  { id: "ka", name: "Georgian", flag: "🇬🇪", langCode: "ka-GE", sampleLabel: "Tbilisi voice sample", sampleText: "ბუნებრივი ხმა დაბალი დაყოვნებით." },
  { id: "en", name: "English", flag: "🇺🇸", langCode: "en-US", sampleLabel: "New York voice sample", sampleText: "Fluent and native speech synthesized in real time." },
  { id: "fr", name: "French", flag: "🇫🇷", langCode: "fr-FR", sampleLabel: "Paris voice sample", sampleText: "Une voix naturelle à très faible latence." },
  { id: "de", name: "German", flag: "🇩🇪", langCode: "de-DE", sampleLabel: "Berlin voice sample", sampleText: "Klare Sprachsynthese mit geringer Latenz." },
  { id: "es", name: "Spanish", flag: "🇪🇸", langCode: "es-ES", sampleLabel: "Madrid voice sample", sampleText: "Voz fluida y natural en tiempo real." },
  { id: "ja", name: "Japanese", flag: "🇯🇵", langCode: "ja-JP", sampleLabel: "Tokyo voice sample", sampleText: "低遅延で自然な音声合成をお届けします。" },
  { id: "it", name: "Italian", flag: "🇮🇹", langCode: "it-IT", sampleLabel: "Rome voice sample", sampleText: "Voce naturale e fluida in tempo reale." },
];

const PAGE_SIZE = 6;

export interface GlobalLocalesSectionProps {
  titlePrefix?: string;
  titleEmphasis?: string;
  locales?: LocaleItem[];
  exploreLabel?: string;
  exploreHref?: string;
  enableSpeechSynthesis?: boolean;
  onPlayLocale?: (locale: LocaleItem, isPlaying: boolean) => void;
}

export const GlobalLocalesSection: React.FC<GlobalLocalesSectionProps> = ({
  titlePrefix = "Fluent and native,",
  titleEmphasis = "worldwide",
  locales = LOCALES,
  exploreLabel = "Explore 49 languages",
  exploreHref = "#languages",
  enableSpeechSynthesis = true,
  onPlayLocale,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [page, setPage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState(1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const playingRef = useRef(isPlaying);
  const rateRef = useRef(rate);
  playingRef.current = isPlaying;
  rateRef.current = rate;

  const totalPages = Math.max(1, Math.ceil(locales.length / PAGE_SIZE));
  const visibleLocales = useMemo(() => {
    const start = page * PAGE_SIZE;
    return locales.slice(start, start + PAGE_SIZE);
  }, [locales, page]);

  const activeLocale = locales[selectedIndex] ?? locales[0];

  const speakLocale = (locale: LocaleItem, speed: number) => {
    if (!enableSpeechSynthesis || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(locale.sampleText);
    utterance.lang = locale.langCode;
    utterance.rate = speed;
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const selectLocale = (index: number, autoPlay = false) => {
    const wrapped = (index + locales.length) % locales.length;
    const nextLocale = locales[wrapped];
    setSelectedIndex(wrapped);
    setPage(Math.floor(wrapped / PAGE_SIZE));

    if (autoPlay) {
      setIsPlaying(true);
      speakLocale(nextLocale, rate);
      onPlayLocale?.(nextLocale, true);
    } else {
      stopSpeech();
      setIsPlaying(false);
      onPlayLocale?.(nextLocale, false);
    }
  };

  const handleTogglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (next) {
      speakLocale(activeLocale, rate);
    } else {
      stopSpeech();
    }
    onPlayLocale?.(activeLocale, next);
  };

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = 440;
      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }

      const t = now * 0.001;
      const playing = playingRef.current;
      const currentRate = rateRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2 - 14;

      // 1) حلقات صوتية نابضة خلف التمثال
      const ringCount = 3;
      for (let i = 0; i < ringCount; i++) {
        const phase = ((t * (playing ? 0.95 : 0.35) + i / ringCount) % 1);
        const radius = 112 + phase * 86;
        const alpha = (1 - phase) * (playing ? 0.24 : 0.09);
        ctx.strokeStyle = `rgba(17, 24, 39, ${alpha.toFixed(3)})`;
        ctx.lineWidth = playing ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // حركة رأس خفيفة تتبع المؤشر + تنفس
      const headTiltX = pointerRef.current.x * 7 + Math.sin(t * 1.1) * 1.8;
      const headTiltY = pointerRef.current.y * 4 + Math.cos(t * 1.6) * (playing ? 3.2 : 1.5);
      const jawOpen = playing
        ? Math.max(0, (Math.sin(t * 11 * currentRate) * 0.5 + 0.5) * 6.5)
        : 0;

      ctx.save();
      ctx.translate(cx + headTiltX, cy + headTiltY);

      // تدرج رخامي كلاسيكي للتمثال الروماني
      const marble = ctx.createLinearGradient(-90, -140, 95, 165);
      marble.addColorStop(0, "#ffffff");
      marble.addColorStop(0.45, "#eceae4");
      marble.addColorStop(1, "#c8c4bc");

      ctx.fillStyle = marble;
      ctx.strokeStyle = "rgba(17, 24, 39, 0.24)";
      ctx.lineWidth = 1.4;

      // قاعدة الصدر والكتفين (Bust)
      ctx.beginPath();
      ctx.moveTo(-104, 152);
      ctx.quadraticCurveTo(-96, 86, -42, 68);
      ctx.lineTo(42, 68);
      ctx.quadraticCurveTo(96, 86, 104, 152);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // طيات التوجا (Toga folds)
      ctx.strokeStyle = "rgba(17, 24, 39, 0.16)";
      ctx.lineWidth = 1.2;
      for (const offset of [-54, -22, 18, 52]) {
        ctx.beginPath();
        ctx.moveTo(offset, 78);
        ctx.quadraticCurveTo(offset * 1.18, 118, offset * 1.05, 150);
        ctx.stroke();
      }

      // الرقبة
      ctx.fillStyle = marble;
      ctx.strokeStyle = "rgba(17, 24, 39, 0.24)";
      ctx.beginPath();
      ctx.roundRect(-27, 26, 54, 52, 16);
      ctx.fill();
      ctx.stroke();

      // الرأس والملامح الرومانية
      ctx.beginPath();
      ctx.ellipse(0, -24, 54, 66, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // إكليل غار بسيط (Laurel)
      ctx.strokeStyle = "rgba(15, 118, 110, 0.65)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -34, 57, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();

      // الجبهة والأنف الروماني المستقيم
      ctx.strokeStyle = "rgba(17, 24, 39, 0.34)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4, -44);
      ctx.lineTo(9, -12);
      ctx.quadraticCurveTo(15, -7, 4, -5);
      ctx.stroke();

      // العينان (مع وميض طبيعي)
      const blink = Math.sin(t * 0.75) > 0.985;
      const eyeOffsetX = pointerRef.current.x * 3.5;
      for (const ex of [-22, 22]) {
        ctx.beginPath();
        if (blink) {
          ctx.moveTo(ex - 9, -30);
          ctx.lineTo(ex + 9, -30);
        } else {
          ctx.ellipse(ex, -30, 10, 5.5, 0, 0, Math.PI * 2);
        }
        ctx.strokeStyle = "rgba(17, 24, 39, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        if (!blink) {
          ctx.fillStyle = "#111827";
          ctx.beginPath();
          ctx.arc(ex + eyeOffsetX * 0.45, -30, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // الفم المتحرك مع الصوت
      ctx.fillStyle = playing ? "#1f2937" : "rgba(17, 24, 39, 0.48)";
      ctx.beginPath();
      ctx.ellipse(0, 16 + jawOpen * 0.25, 15, Math.max(1.6, jawOpen * 0.65), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 2) دبدبات صوتية (Audio Wave Bars) أسفل التمثال
      const barCount = 31;
      const barGap = 6;
      const totalWidth = barCount * barGap;
      const startX = cx - totalWidth / 2;
      const baseY = size - 44;

      for (let i = 0; i < barCount; i++) {
        const distFromCenter = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const envelope = 1 - distFromCenter * 0.68;
        const wave = playing
          ? (0.35 + 0.65 * Math.abs(Math.sin(t * 7.5 * currentRate + i * 0.48))) * envelope
          : (0.14 + 0.1 * Math.abs(Math.sin(t * 1.8 + i * 0.35))) * envelope;

        const h = Math.max(5, wave * 42);
        ctx.fillStyle = playing ? "#111827" : "rgba(17, 24, 39, 0.34)";
        ctx.beginPath();
        ctx.roundRect(startX + i * barGap, baseY - h / 2, 3.2, h, 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
  };

  return (
    <section className="gl-section" aria-labelledby="gl-heading">
      <div className="gl-container">
        <h2 id="gl-heading" className="gl-heading">
          {titlePrefix} <em>{titleEmphasis}</em>
        </h2>

        <div className="gl-frame">
          {/* Left: Animated Roman Bust + Audio Waveforms */}
          <div className="gl-globe-pane">
            <div className="gl-globe-wrap">
              <canvas
                ref={canvasRef}
                className="gl-canvas"
                aria-label="Animated Roman bust reacting to audio waveforms"
                onPointerMove={handlePointerMove}
                onPointerLeave={() => {
                  pointerRef.current = { x: 0, y: 0 };
                }}
              />

              <div className="gl-controls" role="group" aria-label="Locale audio controls">
                <button
                  type="button"
                  className="gl-ctrl-btn gl-ctrl-btn--sm"
                  aria-label="Previous locale"
                  onClick={() => selectLocale(selectedIndex - 1)}
                >
                  |&lt;
                </button>

                <button
                  type="button"
                  className="gl-ctrl-btn gl-ctrl-btn--lg"
                  aria-label={isPlaying ? "Pause sample" : "Play sample"}
                  aria-pressed={isPlaying}
                  onClick={handleTogglePlay}
                >
                  {isPlaying ? "❚❚" : "▶"}
                </button>

                <button
                  type="button"
                  className="gl-ctrl-btn gl-ctrl-btn--sm"
                  aria-label="Next locale"
                  onClick={() => selectLocale(selectedIndex + 1)}
                >
                  &gt;|
                </button>
              </div>

              <div className="gl-active-pill" aria-live="polite">
                <span className="gl-flag">{activeLocale.flag}</span>
                <span>{activeLocale.name}</span>
                <button
                  type="button"
                  className="gl-rate-btn"
                  aria-label="Cycle speech rate"
                  onClick={() => setRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 0.85 : 1))}
                >
                  {rate}x
                </button>
              </div>
            </div>
          </div>

          {/* Right: Locales List */}
          <div className="gl-list-pane">
            <div className="gl-list-header">Most popular locales</div>

            <ul className="gl-list" role="list">
              {visibleLocales.map((locale) => {
                const globalIndex = locales.findIndex((item) => item.id === locale.id);
                const isSelected = globalIndex === selectedIndex;

                return (
                  <li key={locale.id} className="gl-list-item">
                    <button
                      type="button"
                      className={`gl-row-btn ${isSelected ? "is-selected" : ""}`}
                      onClick={() => selectLocale(globalIndex, true)}
                    >
                      <span className="gl-play-icon" aria-hidden="true">
                        {isSelected && isPlaying ? "❚❚" : "▶"}
                      </span>
                      <span className="gl-flag" aria-hidden="true">
                        {locale.flag}
                      </span>
                      <span className="gl-locale-name">{locale.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="gl-list-footer">
              <div className="gl-pager">
                <button
                  type="button"
                  className="gl-page-btn"
                  aria-label="Previous locales page"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  &lsaquo;
                </button>
                <button
                  type="button"
                  className="gl-page-btn"
                  aria-label="Next locales page"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                >
                  &rsaquo;
                </button>
              </div>

              <a href={exploreHref} className="gl-explore-link">
                {exploreLabel} &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GlobalLocalesSection;