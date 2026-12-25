"use client";

import { useEffect, useRef, useState } from "react";
import { Share2, Check } from "lucide-react";

export function CaseStudyReadingBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const bar = barRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div
        ref={barRef}
        aria-hidden
        className="no-print fixed top-0 left-0 right-0 z-[90] h-[3px] origin-left bg-accent-press pointer-events-none"
        style={{ transform: "scaleX(0)" }}
      />
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 border border-ink-primary bg-paper-alt px-3 py-1.5 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-accent-press" /> : <Share2 className="h-3.5 w-3.5" />}
        {copied ? "Link Copied" : "Share Case Study"}
      </button>
    </>
  );
}
