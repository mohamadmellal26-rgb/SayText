import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CornerDownLeft, Pause, Play, Sparkles } from 'lucide-react';
import styles from './HeroAudioShowcase.module.css';

interface LocalePreset {
  id: string;
  flag: string;
  name: string;
  langCode: string;
  lat: number;
  lon: number;
  description: string;
  samplePrompt: string;
}

const LOCALE_PRESETS: LocalePreset[] = [
  {
    id: 'se',
    flag: '🇸🇪',
    name: 'Swedish',
    langCode: 'sv-SE',
    lat: 59.3,
    lon: 18.0,
    description: 'Calm and steady, with clear Nordic diction and natural pauses.',
    samplePrompt: 'Välkommen tillbaka—din röstpipeline är redo med låg latens.',
  },
  {
    id: 'us',
    flag: '🇺🇸',
    name: 'English (US)',
    langCode: 'en-US',
    lat: 39.8,
    lon: -98.5,
    description: 'Crisp studio narration, built for product demos and docs.',
    samplePrompt: 'Deploy low-latency voice agents across web and mobile in minutes.',
  },
  {
    id: 'fr',
    flag: '🇫🇷',
    name: 'French',
    langCode: 'fr-FR',
    lat: 46.2,
    lon: 2.2,
    description: 'Warm conversational tone with subtle room presence.',
    samplePrompt: 'Bonjour ! Comment souhaitez-vous personnaliser votre voix aujourd’hui ?',
  },
  {
    id: 'de',
    flag: '🇩🇪',
    name: 'German',
    langCode: 'de-DE',
    lat: 51.1,
    lon: 10.4,
    description: 'Grounded and unhurried, tailored for long-form explainers.',
    samplePrompt: 'Jede Silbe bleibt auch bei dichten technischen Skripten ausgewogen.',
  },
  {
    id: 'dz',
    flag: '🇩🇿',
    name: 'Arabic',
    langCode: 'ar-DZ',
    lat: 28.0,
    lon: 2.6,
    description: 'Expressive broadcast delivery with articulate pacing.',
    samplePrompt: 'صوت طبيعي وسريع الاستجابة مع تحكم دقيق في الإلقاء.',
  },
];

// قارات مبسطة كـ [lat, lon] لرسم خريطة حقيقية قابلة للدوران على Canvas
const CONTINENT_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [68, -165], [71, -130], [60, -95], [49, -125], [32, -117], [19, -105],
    [15, -84], [25, -80], [45, -67], [58, -62], [68, -165],
  ],
  // South America
  [
    [12, -72], [5, -50], [-10, -35], [-24, -43], [-38, -58], [-54, -68],
    [-40, -73], [-18, -71], [-4, -81], [12, -72],
  ],
  // Europe
  [
    [36, -9], [43, -9], [48, -5], [58, 5], [70, 26], [60, 30],
    [45, 38], [41, 29], [37, 22], [40, 18], [44, 12], [36, -9],
  ],
  // Africa
  [
    [36, -6], [33, 11], [31, 32], [12, 44], [11, 51], [-12, 40],
    [-26, 33], [-34, 19], [-17, 12], [5, 9], [15, -17], [36, -6],
  ],
  // Asia
  [
    [41, 29], [55, 38], [72, 60], [73, 105], [64, 170], [52, 141],
    [35, 139], [22, 114], [10, 105], [22, 88], [8, 77], [25, 56],
    [37, 49], [41, 29],
  ],
  // Australia
  [
    [-12, 131], [-16, 146], [-28, 153], [-38, 145], [-34, 115], [-22, 114],
    [-12, 131],
  ],
];

interface InteractiveGlobeProps {
  locales: LocalePreset[];
  selectedIndex: number;
  playing: boolean;
  onSelect: (index: number) => void;
  onTogglePlay: () => void;
}

function InteractiveGlobe({
  locales,
  selectedIndex,
  playing,
  onSelect,
  onTogglePlay,
}: InteractiveGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const yawRef = useRef(-0.4); // دوران أفقي بالراديان
  const pitchRef = useRef(0.28); // ميل رأسي
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const activeLocale = locales[selectedIndex] ?? locales[0];

  // توجيه الكرة نحو الدولة المختارة بسلاسة عند تغيير التبويب/الزر
  useEffect(() => {
    const target = locales[selectedIndex];
    if (!target) return;
    yawRef.current = (-target.lon * Math.PI) / 180;
    pitchRef.current = (target.lat * Math.PI) / 180 * 0.45;
  }, [selectedIndex, locales]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;

    const project = (latDeg: number, lonDeg: number, yaw: number, pitch: number, cx: number, cy: number, r: number) => {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180 + yaw;

      const x0 = Math.cos(lat) * Math.sin(lon);
      const y0 = -Math.sin(lat);
      const z0 = Math.cos(lat) * Math.cos(lon);

      const y1 = y0 * Math.cos(pitch) - z0 * Math.sin(pitch);
      const z1 = y0 * Math.sin(pitch) + z0 * Math.cos(pitch);

      return {
        x: cx + x0 * r,
        y: cy + y1 * r,
        z: z1,
      };
    };

    const draw = () => {
      const cx = size / 2;
      const cy = size / 2;
      const r = 148;

      ctx.clearRect(0, 0, size, size);

      // هالة مدارية خفيفة
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r + 14, r + 4, -0.25, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // سطح المحيط
      const ocean = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r * 1.05);
      ocean.addColorStop(0, '#1d4ed8');
      ocean.addColorStop(0.55, '#0f766e');
      ocean.addColorStop(1, '#090d16');
      ctx.fillStyle = ocean;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      const yaw = yawRef.current;
      const pitch = pitchRef.current;

      // خطوط الطول والعرض
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        for (let lon = -180; lon <= 180; lon += 10) {
          const p = project(lat, lon, yaw, pitch, cx, cy, r);
          if (lon === -180) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // القارات
      ctx.fillStyle = 'rgba(167, 243, 208, 0.78)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 0.8;

      for (const poly of CONTINENT_POLYGONS) {
        ctx.beginPath();
        let started = false;
        let visibleCount = 0;

        for (const [lat, lon] of poly) {
          const p = project(lat, lon, yaw, pitch, cx, cy, r);
          if (p.z > -0.15) visibleCount++;
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.closePath();
        if (visibleCount >= 2) {
          ctx.fill();
          ctx.stroke();
        }
      }

      // تظليل كروي ثلاثي الأبعاد
      const shade = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.08, cx, cy, r * 1.06);
      shade.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      shade.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
      ctx.fillStyle = shade;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // نقاط اللغات
      locales.forEach((loc, idx) => {
        const p = project(loc.lat, loc.lon, yaw, pitch, cx, cy, r);
        if (p.z <= 0) return;

        const isSelected = idx === selectedIndex;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isSelected ? 6.5 : 3.8, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#ffffff' : '#38bdf8';
        ctx.fill();

        if (isSelected) {
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      ctx.restore();

      // إطار الكرة
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      if (!dragRef.current.active) {
        yawRef.current += playing ? 0.012 : 0.003;
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [locales, selectedIndex, playing]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    yawRef.current += dx * 0.012;
    pitchRef.current = Math.max(-1.1, Math.min(1.1, pitchRef.current + dy * 0.01));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className={styles.globeStage}>
      <canvas
        ref={canvasRef}
        width={340}
        height={340}
        aria-label="Interactive Earth globe. Drag to rotate."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={styles.globeCanvas}
      />

      <div className={styles.globeOverlay}>
        <button
          type="button"
          onClick={() => onSelect((selectedIndex - 1 + locales.length) % locales.length)}
          aria-label="Previous locale"
          className={styles.globeMiniBtn}
        >
          <ChevronLeft size={16} />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? `Pause ${activeLocale.name}` : `Play ${activeLocale.name}`}
          className={styles.globePlayBtn}
        >
          {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        </button>

        <button
          type="button"
          onClick={() => onSelect((selectedIndex + 1) % locales.length)}
          aria-label="Next locale"
          className={styles.globeMiniBtn}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className={styles.globeBadge}>
        <span>{activeLocale.flag}</span>
        <span>{activeLocale.name}</span>
      </div>
    </div>
  );
}

function getCircularLocale(baseIndex: number, offset: number): LocalePreset {
  const len = LOCALE_PRESETS.length;
  return LOCALE_PRESETS[(baseIndex + offset + len) % len];
}

export function HeroAudioShowcase() {
  const [activeIndex, setActiveIndex] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [text, setText] = useState('');

  const left = getCircularLocale(activeIndex, -1);
  const center = getCircularLocale(activeIndex, 0);
  const right = getCircularLocale(activeIndex, 1);

  const speakSample = (locale: LocalePreset, customText?: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(customText?.trim() || locale.samplePrompt);
    utterance.lang = locale.langCode;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleTogglePlay = () => {
    if (playing) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setPlaying(false);
      return;
    }
    setPlaying(true);
    speakSample(center, text);
  };

  const selectLocale = (index: number) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
    setActiveIndex((index + LOCALE_PRESETS.length) % LOCALE_PRESETS.length);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <section className={styles.section} dir="ltr">
      <div className={styles.eyebrow}>TEXT-TO-SPEECH</div>

      <h1 className={styles.title}>
        <span className={styles.titleMuted}>Text-to-Speech in 50 ms</span>
        <br />
        <span>that nails the hard parts</span>
      </h1>

      <p className={styles.subtitle}>
        Drag the globe to explore regions, switch locales, and preview low-latency speech.
      </p>

      <div className={styles.stage}>
        <InteractiveGlobe
          locales={LOCALE_PRESETS}
          selectedIndex={activeIndex}
          playing={playing}
          onSelect={selectLocale}
          onTogglePlay={handleTogglePlay}
        />

        <div className={styles.metaRow}>
          <button
            type="button"
            onClick={() => selectLocale(activeIndex - 1)}
            aria-label="Previous locale"
            className={styles.arrowBtn}
          >
            <ChevronLeft />
          </button>

          <div className={`${styles.voiceMeta} ${styles.voiceMetaSide}`}>
            <div className={styles.voiceTitle}>
              {left.flag} {left.name}
            </div>
            <div className={styles.voiceDesc}>{left.description}</div>
          </div>

          <div className={`${styles.voiceMeta} ${styles.voiceMetaCenter}`}>
            <div className={styles.voiceTitle}>
              {center.flag} {center.name}
            </div>
            <div className={styles.voiceDesc}>{center.description}</div>
          </div>

          <div className={`${styles.voiceMeta} ${styles.voiceMetaSide}`}>
            <div className={styles.voiceTitle}>
              {right.flag} {right.name}
            </div>
            <div className={styles.voiceDesc}>{right.description}</div>
          </div>

          <button
            type="button"
            onClick={() => selectLocale(activeIndex + 1)}
            aria-label="Next locale"
            className={styles.arrowBtn}
          >
            <ChevronRight />
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPlaying(true);
          speakSample(center, text);
        }}
        className={styles.promptForm}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type text to speak..."
          className={styles.promptInput}
        />

        <button
          type="button"
          className={styles.inspiredBtn}
          onClick={() => setText(center.samplePrompt)}
        >
          <Sparkles size={13} />
          Get inspired
        </button>

        <button type="submit" aria-label="Generate speech" className={styles.submitBtn}>
          <CornerDownLeft size={17} />
        </button>
      </form>
    </section>
  );
}

export default HeroAudioShowcase;