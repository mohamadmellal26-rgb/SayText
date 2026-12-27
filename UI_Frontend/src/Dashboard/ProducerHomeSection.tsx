import { useEffect, useRef, useState, type ComponentType, type FormEvent } from 'react';
import {
  ArrowUp,
  AudioWaveform,
  BookAudio,
  Clapperboard,
  Download,
  FileAudio,
  Image,
  Languages,
  LayoutGrid,
  Loader2,
  Mic,
  MoreHorizontal,
  Music,
  Pause,
  Play,
  Plus,
  UserSquare2,
  X,
} from 'lucide-react';
import styles from './ProducerHomeSection.module.css';

export interface QuickActionItem {
  id: string;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

export interface BannerSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  secondaryLabel: string;
  highlights: string[];
  sampleText: string;
}

const DEFAULT_API_BASE_URL = 'http://127.0.0.1:8000';

const QUICK_ACTIONS: QuickActionItem[] = [
  { id: 'speech', label: 'Speech', icon: AudioWaveform },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'voice-clone', label: 'Voice Clone', icon: LayoutGrid },
  { id: 'image', label: 'Image', icon: Image },
  { id: 'video', label: 'Video', icon: Clapperboard },
  { id: 'dubbing', label: 'Dubbing', icon: Languages },
  { id: 'avatar', label: 'Avatar', icon: UserSquare2 },
  { id: 'transcribe', label: 'Transcribe', icon: FileAudio },
  { id: 'audiobooks', label: 'Audiobooks', icon: BookAudio },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

const BANNER_SLIDES: BannerSlide[] = [
  {
    id: 'saytext-v4',
    badge: 'Natural',
    title: 'Introducing SayText v4',
    subtitle: 'Our fastest and most emotive voice model yet.',
    ctaLabel: 'Try v4',
    secondaryLabel: 'Learn more',
    highlights: [
      'Inline voice control',
      'Consistent speaker identity',
      'Seamless regenerations',
      'Better multilingual quality',
      'More expressive voices',
    ],
    sampleText: 'SayText v4 delivers natural pacing and expressive intonation in real time.',
  },
  {
    id: 'voice-agents',
    badge: 'Low Latency',
    title: 'Production Voice Agents',
    subtitle: 'Sub-75ms streaming synthesis with instant barge-in.',
    ctaLabel: 'Open Studio',
    secondaryLabel: 'Docs',
    highlights: [
      'WebSocket streaming',
      'Custom pronunciation rules',
      'Deterministic seed control',
      'Multi-region failover',
      'Usage telemetry',
    ],
    sampleText: 'Streaming voice agents built for low-latency customer workflows.',
  },
  {
    id: 'studio-flows',
    badge: 'Workflows',
    title: 'Multi-Track Audio Flows',
    subtitle: 'Combine voiceovers, sound effects, and dubbing in one timeline.',
    ctaLabel: 'Launch Flows',
    secondaryLabel: 'Examples',
    highlights: [
      'Scene-level direction',
      'Batch localization',
      'Loudness normalization',
      'Stem export',
      'Team review links',
    ],
    sampleText: 'Automate narration and sound design across your entire release pipeline.',
  },
  {
    id: 'clone-lab',
    badge: 'Instant',
    title: 'Studio Voice Cloning',
    subtitle: 'Preserve timbre and cadence from short reference clips.',
    ctaLabel: 'Clone Voice',
    secondaryLabel: 'Safety',
    highlights: [
      'Noise-resilient capture',
      'Cross-lingual transfer',
      'Fine-grained stability',
      'Private workspace lock',
      'API ready',
    ],
    sampleText: 'Create a consistent brand voice without sacrificing clarity.',
  },
];

interface ProducerHomeSectionProps {
  userName?: string;
  apiBaseUrl?: string;
  voiceId?: string;
  onPromptSubmit?: (prompt: string, isAlpha: boolean) => void;
  onActionSelect?: (action: QuickActionItem) => void;
  onSlideAction?: (slide: BannerSlide, mode: 'primary' | 'secondary') => void;
  onStatusChange?: (status: string) => void;
}

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function ProducerHomeSection({
  userName = 'Mohamad',
  apiBaseUrl = DEFAULT_API_BASE_URL,
  voiceId = 'v1',
  onPromptSubmit,
  onActionSelect,
  onSlideAction,
  onStatusChange,
}: ProducerHomeSectionProps) {
  const [prompt, setPrompt] = useState('');
  const [alphaMode, setAlphaMode] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isSubmittingPrompt, setIsSubmittingPrompt] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [activeSourceLabel, setActiveSourceLabel] = useState<string | null>(null);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const baseUrl = apiBaseUrl.replace(/\/+$/, '');
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const synthSupportedRef = useRef(
    typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  const currentSlide = BANNER_SLIDES[activeSlideIndex] ?? BANNER_SLIDES[0];

  const stopPreview = (clearAudio = false) => {
    abortRef.current?.abort();
    abortRef.current = null;

    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }

    if (clearAudio && audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
      setAudioUrl(null);
      setActiveSourceLabel(null);
      setAudioTime(0);
      setAudioDuration(0);
    }

    if (synthSupportedRef.current) {
      window.speechSynthesis.cancel();
    }

    setIsSynthesizing(false);
    setIsPlayingPreview(false);
  };

  useEffect(() => {
    return () => {
      stopPreview(true);
    };
  }, []);

  const fallbackBrowserSpeech = (text: string) => {
    if (!synthSupportedRef.current) {
      setIsPlayingPreview(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsPlayingPreview(true);
    utterance.onend = () => setIsPlayingPreview(false);
    utterance.onerror = () => setIsPlayingPreview(false);
    window.speechSynthesis.speak(utterance);
  };

  const playSynthesizedText = async (text: string, label: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    stopPreview(false);
    setIsSynthesizing(true);
    setActiveSourceLabel(label);
    onStatusChange?.(`Generating WAV for "${label}"...`);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch(`${baseUrl}/api/synthesize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          voice_id: voiceId,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => null);
        throw new Error(err?.detail || `HTTP ${response.status}`);
      }

      const blob = await response.blob();
      if (controller.signal.aborted) return;

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      const nextUrl = URL.createObjectURL(blob);
      audioUrlRef.current = nextUrl;
      setAudioTime(0);
      setAudioDuration(0);
      setAudioUrl(nextUrl);
      setIsSynthesizing(false);

      requestAnimationFrame(async () => {
        const el = audioElRef.current;
        if (!el) return;
        try {
          await el.play();
          setIsPlayingPreview(true);
          onStatusChange?.(`Playing generated WAV: ${label}`);
        } catch {
          setIsPlayingPreview(false);
        }
      });
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      setIsSynthesizing(false);
      const message = (error as Error).message || 'Backend error';
      onStatusChange?.(
        `Backend audio unavailable (${message}); falling back to browser speech`
      );
      fallbackBrowserSpeech(trimmed);
    }
  };

  const handleTogglePreview = async () => {
    if (isSynthesizing) {
      stopPreview(false);
      onStatusChange?.('Cancelled synthesis request');
      return;
    }

    if (isPlayingPreview) {
      stopPreview(false);
      onStatusChange?.('Stopped audio preview');
      return;
    }

    if (audioUrl && activeSourceLabel === currentSlide.title && audioElRef.current) {
      await audioElRef.current.play().catch(() => {});
      setIsPlayingPreview(true);
      return;
    }

    await playSynthesizedText(currentSlide.sampleText, currentSlide.title);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || isSubmittingPrompt || isSynthesizing) return;

    setIsSubmittingPrompt(true);
    onPromptSubmit?.(trimmed, alphaMode);

    try {
      await fetch(`${baseUrl}/api/prompts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, alpha: alphaMode }),
      }).catch(() => null);

      await playSynthesizedText(trimmed, 'Input Speech');
      setPrompt('');
    } finally {
      setIsSubmittingPrompt(false);
    }
  };

  const handleSelectSlide = (index: number) => {
    stopPreview(false);
    setActiveSlideIndex(index);
  };

  const handleTogglePlayerAudio = () => {
    const el = audioElRef.current;
    if (!el) return;
    if (isPlayingPreview) {
      el.pause();
    } else {
      el.play().catch(() => {});
    }
  };

  return (
    <section className={styles.wrapper} aria-label="Producer home">
      <div className={styles.heroBlock}>
        <h1 className={styles.heading}>How can Producer help you, {userName}?</h1>

        <form className={styles.composer} onSubmit={handleSubmit}>
          <span className={styles.composerOrb} aria-hidden="true" />

          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Attach reference"
            onClick={() => onActionSelect?.(QUICK_ACTIONS[3])}
          >
            <Plus size={18} />
          </button>

          <input
            type="text"
            className={styles.composerInput}
            placeholder="Type text to synthesize & play..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Producer prompt"
          />

          <button
            type="button"
            className={`${styles.alphaBadge} ${alphaMode ? styles.alphaActive : ''}`}
            onClick={() => setAlphaMode((prev) => !prev)}
            aria-pressed={alphaMode}
          >
            Alpha
          </button>

          <button
            type="button"
            className={`${styles.iconBtn} ${isRecording ? styles.recordingBtn : ''}`}
            aria-label={isRecording ? 'Stop voice input' : 'Start voice input'}
            aria-pressed={isRecording}
            onClick={() => setIsRecording((prev) => !prev)}
          >
            <Mic size={17} />
          </button>

          <button
            type="submit"
            className={`${styles.sendBtn} ${
              prompt.trim() && !isSubmittingPrompt && !isSynthesizing
                ? styles.sendBtnReady
                : ''
            }`}
            aria-label="Synthesize and play prompt"
            disabled={!prompt.trim() || isSubmittingPrompt || isSynthesizing}
          >
            {isSubmittingPrompt || isSynthesizing ? (
              <Loader2 size={17} className={styles.spinner} />
            ) : (
              <ArrowUp size={17} />
            )}
          </button>
        </form>

        {audioUrl && (
          <div className={styles.playerBar} role="region" aria-label="Audio player">
            <audio
              ref={audioElRef}
              src={audioUrl}
              preload="metadata"
              onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime || 0)}
              onPlay={() => setIsPlayingPreview(true)}
              onPause={() => setIsPlayingPreview(false)}
              onEnded={() => {
                setIsPlayingPreview(false);
                setAudioTime(0);
                onStatusChange?.('Finished playing WAV audio');
              }}
              onError={() => {
                setIsPlayingPreview(false);
                onStatusChange?.('Audio playback error');
              }}
            />

            <button
              type="button"
              className={styles.playerToggleBtn}
              aria-label={isPlayingPreview ? 'Pause audio' : 'Play audio'}
              onClick={handleTogglePlayerAudio}
            >
              {isPlayingPreview ? <Pause size={13} /> : <Play size={13} />}
            </button>

            <span className={styles.playerLabel}>{activeSourceLabel ?? 'WAV Audio'}</span>

            <input
              type="range"
              className={styles.playerScrubber}
              min={0}
              max={audioDuration || 1}
              step={0.05}
              value={Math.min(audioTime, audioDuration || 1)}
              aria-label="Seek audio"
              onChange={(e) => {
                const nextTime = Number(e.target.value);
                setAudioTime(nextTime);
                if (audioElRef.current) {
                  audioElRef.current.currentTime = nextTime;
                }
              }}
            />

            <span className={styles.playerTime}>
              {formatAudioTime(audioTime)} / {formatAudioTime(audioDuration)}
            </span>

            <a
              href={audioUrl}
              download="saytext-output.wav"
              className={styles.playerActionLink}
              aria-label="Download WAV"
              title="Download WAV"
            >
              <Download size={14} />
            </a>

            <button
              type="button"
              className={styles.playerActionLink}
              aria-label="Close player"
              title="Close player"
              onClick={() => stopPreview(true)}
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      <div className={styles.actionsRow} role="list" aria-label="Quick actions">
        {QUICK_ACTIONS.map((action) => {
          const IconComponent = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              role="listitem"
              className={styles.actionTile}
              onClick={() => onActionSelect?.(action)}
            >
              <span className={styles.actionBox}>
                <IconComponent size={19} />
              </span>
              <span className={styles.actionLabel}>{action.label}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.bannerCard} role="region" aria-roledescription="carousel">
        <div className={styles.bannerLeft}>
          {currentSlide.highlights.map((item) => (
            <span key={item} className={styles.highlightItem}>
              {item}
            </span>
          ))}
        </div>

        <div className={styles.bannerCenter}>
          <h2 className={styles.bannerTitle}>{currentSlide.title}</h2>
          <p className={styles.bannerSubtitle}>{currentSlide.subtitle}</p>
          <div className={styles.bannerCtas}>
            <button
              type="button"
              className={styles.bannerPrimaryBtn}
              onClick={() => onSlideAction?.(currentSlide, 'primary')}
            >
              {currentSlide.ctaLabel}
            </button>
            <button
              type="button"
              className={styles.bannerSecondaryBtn}
              onClick={() => onSlideAction?.(currentSlide, 'secondary')}
            >
              {currentSlide.secondaryLabel}
            </button>
          </div>
        </div>

        <div className={styles.bannerRight}>
          <span className={styles.orbA} aria-hidden="true" />
          <span className={styles.orbB} aria-hidden="true" />
          <span className={styles.orbC} aria-hidden="true" />
          <span className={styles.orbD} aria-hidden="true" />
          <span className={styles.naturalPill}>{currentSlide.badge}</span>
          <button
            type="button"
            className={`${styles.playBtn} ${isSynthesizing ? styles.loadingBtn : ''}`}
            aria-label={
              isSynthesizing
                ? 'Generating sample, click to cancel'
                : isPlayingPreview
                  ? 'Pause sample'
                  : 'Play sample'
            }
            aria-busy={isSynthesizing}
            onClick={handleTogglePreview}
          >
            {isSynthesizing ? (
              <Loader2 size={16} className={styles.spinner} />
            ) : isPlayingPreview ? (
              <Pause size={16} />
            ) : (
              <Play size={16} />
            )}
          </button>
        </div>
      </div>

      <div className={styles.dotsRow} role="tablist" aria-label="Featured slides">
        {BANNER_SLIDES.map((slide, index) => {
          const active = index === activeSlideIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Slide ${index + 1}: ${slide.title}`}
              className={`${styles.dot} ${active ? styles.dotActive : ''}`}
              onClick={() => handleSelectSlide(index)}
            />
          );
        })}
      </div>
    </section>
  );
}

export default ProducerHomeSection;