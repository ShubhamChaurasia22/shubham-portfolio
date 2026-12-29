"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const STORAGE_KEY = "paper_sound_enabled";

/**
 * Synthesizes a clearly audible, tactile paper/typewriter press sound:
 * 1) Short bandpass-filtered noise burst (cardstock snap)
 * 2) Warm soft thump (mechanical key body)
 * Zero external audio files; strictly MUTED by default.
 */
function playPressTick(ctx: AudioContext) {
  const now = ctx.currentTime;

  // 1. Crisp paper / typewriter snap (filtered noise)
  const bufferSize = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1900, now);
  filter.Q.setValueAtTime(1.1, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.28, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // 2. Warm tactile press body
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(82, now + 0.055);

  oscGain.gain.setValueAtTime(0.18, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.065);
}

export function PaperSoundToggle() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = (): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    return ctxRef.current;
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    setEnabled(window.localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // Ignore the toggle button itself so it doesn't double-fire
      if (target.closest("[data-sound-toggle='true']")) return;
      if (!target.closest("a, button")) return;

      const ctx = getCtx();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        ctx.resume().then(() => playPressTick(ctx)).catch(() => {});
      } else {
        playPressTick(ctx);
      }
    };

    // Capture phase ensures sound plays BEFORE route transitions or stopPropagation
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [enabled]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    trackEvent("sound_toggle", { enabled: next });
    if (next) {
      const ctx = getCtx();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        ctx.resume().then(() => playPressTick(ctx)).catch(() => {});
      } else {
        playPressTick(ctx);
      }
    }
  };

  return (
    <button
      type="button"
      data-sound-toggle="true"
      onClick={toggle}
      aria-label={enabled ? "Mute paper click sound" : "Enable subtle paper click sound"}
      aria-pressed={enabled}
      title={enabled ? "Sound ON" : "Sound OFF"}
      className={`inline-flex h-8 w-8 items-center justify-center border border-ink-primary leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper-base cursor-pointer ${
        enabled
          ? "bg-ink-primary text-paper-base hover:bg-accent-press hover:border-accent-press"
          : "bg-transparent text-ink-primary hover:bg-ink-primary hover:text-paper-base"
      }`}
    >
      {enabled ? <Volume2 className="h-3.5 w-3.5 shrink-0" /> : <VolumeX className="h-3.5 w-3.5 shrink-0" />}
    </button>
  );
}
