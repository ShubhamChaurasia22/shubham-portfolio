"use client";

import { useState } from "react";
import { Gauge, Zap, Layers } from "lucide-react";

interface StageMetric {
  label: string;
  beforeMs: number;
  afterMs: number;
  detail: string;
}

interface PerformanceSimulatorProps {
  projectName: string;
  category: "sfcc" | "fullstack" | "ai" | "webgl";
}

const SCENARIOS: Record<
  PerformanceSimulatorProps["category"],
  {
    title: string;
    fixSummary: string;
    stages: StageMetric[];
  }
> = {
  sfcc: {
    title: "SFRA Storefront & Flyout Render Waterfall",
    fixSummary:
      "Replaced blocking client-side cart/search re-queries with cached SFRA fragment endpoints, debounced OCAPI/SCAPI calls, and zero-CLS skeleton heights.",
    stages: [
      {
        label: "Controller / Cache TTFB",
        beforeMs: 680,
        afterMs: 145,
        detail: "Page Cache + Fragment TTL separation",
      },
      {
        label: "Search & Filter Flyout Data",
        beforeMs: 540,
        afterMs: 165,
        detail: "Debounced query + payload projection",
      },
      {
        label: "Main-Thread JS & Hydration",
        beforeMs: 490,
        afterMs: 140,
        detail: "Deferred non-critical listeners + DOM batching",
      },
      {
        label: "LCP Media & CLS Stabilizer",
        beforeMs: 610,
        afterMs: 190,
        detail: "Explicit aspect boxes + priority image preloads",
      },
    ],
  },
  fullstack: {
    title: "Full-Stack SSR/ISR & Media Pipeline",
    fixSummary:
      "Moved heavy queries to server-side ISR, added Postgres indexed pagination, and shifted media transformations to CDN edge presets.",
    stages: [
      {
        label: "SSR / ISR Document Delivery",
        beforeMs: 590,
        afterMs: 110,
        detail: "Incremental Static Regeneration + Edge headers",
      },
      {
        label: "Postgres / REST Query Path",
        beforeMs: 460,
        afterMs: 95,
        detail: "Indexed lookups + selective field projection",
      },
      {
        label: "Asset & Masonry Paint",
        beforeMs: 720,
        afterMs: 210,
        detail: "Responsive srcset + lazy intersection reveal",
      },
      {
        label: "Interactive Hydration",
        beforeMs: 380,
        afterMs: 115,
        detail: "React Server Components boundary split",
      },
    ],
  },
  ai: {
    title: "AI Inference & Streaming Response Path",
    fixSummary:
      "Added structured prompt compression, sliding-window rate limits, and deterministic fallback responses when upstream inference is busy.",
    stages: [
      {
        label: "Context Assembly",
        beforeMs: 320,
        afterMs: 65,
        detail: "Compact pre-indexed resume/project context",
      },
      {
        label: "LLM Inference Roundtrip",
        beforeMs: 1180,
        afterMs: 390,
        detail: "Groq fast-path + tight token budget",
      },
      {
        label: "UI State & Render",
        beforeMs: 240,
        afterMs: 55,
        detail: "Optimistic card updates + instant fallback",
      },
    ],
  },
  webgl: {
    title: "Interactive Canvas & Frame Budget",
    fixSummary:
      "Eliminated per-frame allocations, clamped DPR cleanly, and paused idle rendering loops when the viewport settles.",
    stages: [
      {
        label: "Initial Geometry & Asset Load",
        beforeMs: 840,
        afterMs: 230,
        detail: "Pre-baked lightweight assets",
      },
      {
        label: "Frame Render Budget",
        beforeMs: 420,
        afterMs: 120,
        detail: "Demand-based invalidation + ref mutation",
      },
    ],
  },
};

export function PerformanceSimulator({
  projectName,
  category,
}: PerformanceSimulatorProps) {
  const [mode, setMode] = useState<"after" | "before">("after");
  const scenario = SCENARIOS[category] ?? SCENARIOS.fullstack;

  const totalBefore = scenario.stages.reduce((sum, s) => sum + s.beforeMs, 0);
  const totalAfter = scenario.stages.reduce((sum, s) => sum + s.afterMs, 0);
  const maxStage = Math.max(...scenario.stages.map((s) => s.beforeMs));
  const improvementPct = Math.round(((totalBefore - totalAfter) / totalBefore) * 100);

  return (
    <section className="no-print surface-gunmetal p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-primary/25 pb-4">
        <div className="space-y-1">
          <p className="text-pin text-accent-press inline-flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5" /> ARCHITECTURE SIMULATOR · {projectName}
          </p>
          <h3 className="font-display text-2xl uppercase tracking-tight text-ink-primary">
            {scenario.title}
          </h3>
        </div>

        <div className="inline-flex border border-ink-primary">
          <button
            type="button"
            onClick={() => setMode("before")}
            className={`px-3 py-1.5 text-pin transition-colors cursor-pointer ${
              mode === "before"
                ? "bg-ink-primary text-paper-base"
                : "bg-transparent text-ink-primary hover:bg-paper-deep"
            }`}
          >
            Before (Uncached)
          </button>
          <button
            type="button"
            onClick={() => setMode("after")}
            className={`px-3 py-1.5 text-pin border-l border-ink-primary transition-colors cursor-pointer ${
              mode === "after"
                ? "bg-accent-press text-paper-base"
                : "bg-transparent text-ink-primary hover:bg-paper-deep"
            }`}
          >
            After (Optimized)
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {scenario.stages.map((stage) => {
          const activeMs = mode === "after" ? stage.afterMs : stage.beforeMs;
          const pct = Math.max(8, Math.round((activeMs / maxStage) * 100));
          return (
            <div key={stage.label} className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-ink-primary font-medium">{stage.label}</span>
                <span className="text-ink-muted">
                  {stage.detail} ·{" "}
                  <strong
                    className={
                      mode === "after" ? "text-ink-black" : "text-accent-press"
                    }
                  >
                    {activeMs}ms
                  </strong>
                </span>
              </div>
              <div className="h-2.5 w-full border border-ink-primary/40 bg-paper-base overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    mode === "after" ? "bg-ink-primary" : "bg-accent-press"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-primary/25 pt-4 text-xs">
        <p className="text-ink-muted max-w-xl inline-flex items-start gap-2">
          <Layers className="h-4 w-4 text-ink-primary shrink-0 mt-0.5" />
          <span>{scenario.fixSummary}</span>
        </p>
        <div className="border border-ink-primary bg-paper-base px-3 py-1.5 text-pin text-ink-primary inline-flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5 text-accent-press" />
          <span>
            {mode === "after"
              ? `${totalAfter}ms TOTAL (-${improvementPct}% LATENCY)`
              : `${totalBefore}ms UNOPTIMIZED`}
          </span>
        </div>
      </div>
    </section>
  );
}
