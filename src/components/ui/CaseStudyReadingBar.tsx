"use client";

import { useEffect, useState } from "react";
import { Share2, Check } from "lucide-react";

export function CaseStudyReadingBar() {
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
        aria-hidden
        className="fixed top-0 left-0 z-[90] h-[3px] bg-accent-press transition-[width] duration-75"
        style={{ width: `${progress}%` }}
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
