import React, { useState } from "react";
import "./BenchmarkSection.css";

export interface BenchmarkBar {
  id: string;
  label: string;
  value: number;
  unit: string;
  maxValue: number;
  highlight?: boolean;
}

export interface BenchmarkTab {
  id: string;
  label: string;
  headlineMuted: string;
  headlineBright: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  bars: BenchmarkBar[];
}

const DEFAULT_TABS: BenchmarkTab[] = [
  {
    id: "fast",
    label: "Fast",
    headlineMuted: "#1 on Artificial Analysis,",
    headlineBright: "74 ms to first audio",
    description:
      "Artificial Analysis averages time to first audio across every request and prompt length. Of the 21 models it measures, Gradium starts speaking first.",
    ctaLabel: "Read benchmark",
    ctaHref: "#benchmark",
    bars: [
      { id: "gradium", label: "Gradium TTS", value: 74, unit: "ms", maxValue: 320, highlight: true },
      { id: "inworld", label: "Inworld Realtime TTS-2 Flash", value: 86, unit: "ms", maxValue: 320 },
      { id: "fish", label: "Fish Audio S2.1 Pro", value: 265, unit: "ms", maxValue: 320 },
      { id: "cartesia", label: "Cartesia Sonic 3.6", value: 282, unit: "ms", maxValue: 320 },
    ],
  },
  {
    id: "expressive",
    label: "Expressive",
    headlineMuted: "Nuanced prosody,",
    headlineBright: "human-grade pacing",
    description:
      "Captures emphasis, pauses, and emotional cadence across long-form narration without flattening dialogue.",
    ctaLabel: "Read benchmark",
    ctaHref: "#benchmark",
    bars: [
      { id: "gradium", label: "Gradium TTS", value: 96, unit: "MOS ×20", maxValue: 100, highlight: true },
      { id: "inworld", label: "Inworld Realtime TTS-2 Flash", value: 88, unit: "MOS ×20", maxValue: 100 },
      { id: "fish", label: "Fish Audio S2.1 Pro", value: 84, unit: "MOS ×20", maxValue: 100 },
      { id: "cartesia", label: "Cartesia Sonic 3.6", value: 81, unit: "MOS ×20", maxValue: 100 },
    ],
  },
  {
    id: "robust",
    label: "Robust",
    headlineMuted: "Zero dropouts,",
    headlineBright: "99.98% stream stability",
    description:
      "Handles numbers, acronyms, code tokens, and noisy prompts under sustained concurrency without truncation.",
    ctaLabel: "Read benchmark",
    ctaHref: "#benchmark",
    bars: [
      { id: "gradium", label: "Gradium TTS", value: 99, unit: "%", maxValue: 100, highlight: true },
      { id: "inworld", label: "Inworld Realtime TTS-2 Flash", value: 96, unit: "%", maxValue: 100 },
      { id: "fish", label: "Fish Audio S2.1 Pro", value: 91, unit: "%", maxValue: 100 },
      { id: "cartesia", label: "Cartesia Sonic 3.6", value: 89, unit: "%", maxValue: 100 },
    ],
  },
  {
    id: "native",
    label: "Native",
    headlineMuted: "Direct acoustic tokens,",
    headlineBright: "multilingual fluency",
    description:
      "Trained end-to-end on speech representations for natural code-switching and authentic regional phonetics.",
    ctaLabel: "Read benchmark",
    ctaHref: "#benchmark",
    bars: [
      { id: "gradium", label: "Gradium TTS", value: 94, unit: "pts", maxValue: 100, highlight: true },
      { id: "inworld", label: "Inworld Realtime TTS-2 Flash", value: 85, unit: "pts", maxValue: 100 },
      { id: "fish", label: "Fish Audio S2.1 Pro", value: 82, unit: "pts", maxValue: 100 },
      { id: "cartesia", label: "Cartesia Sonic 3.6", value: 79, unit: "pts", maxValue: 100 },
    ],
  },
  {
    id: "controllable",
    label: "Controllable",
    headlineMuted: "Deterministic steerability,",
    headlineBright: "sub-100ms updates",
    description:
      "Tune speed, voice identity, and turn-taking behavior on the fly for live voice agents and interactive apps.",
    ctaLabel: "Read benchmark",
    ctaHref: "#benchmark",
    bars: [
      { id: "gradium", label: "Gradium TTS", value: 95, unit: "pts", maxValue: 100, highlight: true },
      { id: "inworld", label: "Inworld Realtime TTS-2 Flash", value: 87, unit: "pts", maxValue: 100 },
      { id: "fish", label: "Fish Audio S2.1 Pro", value: 80, unit: "pts", maxValue: 100 },
      { id: "cartesia", label: "Cartesia Sonic 3.6", value: 77, unit: "pts", maxValue: 100 },
    ],
  },
];

export interface BenchmarkSectionProps {
  tabs?: BenchmarkTab[];
  initialTabId?: string;
}

export const BenchmarkSection: React.FC<BenchmarkSectionProps> = ({
  tabs = DEFAULT_TABS,
  initialTabId,
}) => {
  const [activeId, setActiveId] = useState<string>(initialTabId ?? tabs[0]?.id ?? "fast");

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  return (
    <section className="bm-section" aria-label="Model benchmarks">
      <div className="bm-container">
        {/* Tabs */}
        <div className="bm-tablist" role="tablist" aria-label="Evaluation dimensions">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`bm-tab ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveId(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Grid */}
        <div className="bm-grid" role="tabpanel">
          {/* Left Column */}
          <div className="bm-copy">
            <h2 className="bm-headline">
              <span className="bm-headline-muted">{activeTab.headlineMuted} </span>
              <span className="bm-headline-bright">{activeTab.headlineBright}</span>
            </h2>

            <p className="bm-description">{activeTab.description}</p>

            <a href={activeTab.ctaHref} className="bm-link">
              {activeTab.ctaLabel}
            </a>
          </div>

          {/* Right Column: Bars */}
          <div className="bm-bars" aria-label="Latency and score comparison">
            {activeTab.bars.map((bar) => {
              const pct = Math.max(4, Math.min(100, (bar.value / bar.maxValue) * 100));
              return (
                <div
                  key={bar.id}
                  className={`bm-bar-row ${bar.highlight ? "is-highlight" : ""}`}
                >
                  <div className="bm-bar-meta">
                    <span className="bm-model-name">{bar.label}</span>
                    <span className="bm-model-value">
                      {bar.value} <small>{bar.unit}</small>
                    </span>
                  </div>

                  <div className="bm-track">
                    <div
                      className="bm-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BenchmarkSection;