"use client";

import { useEffect, useState } from "react";

export function DailyQuote() {
  const [quote, setQuote] = useState<{ q: string; a: string } | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      fetch("/api/quote")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.q) setQuote(d);
        })
        .catch(() => {});
    }, 1200);
    return () => window.clearTimeout(id);
  }, []);

  if (!quote) return null;

  return (
    <p className="font-editorial italic text-xs sm:text-sm text-ink-muted text-center border-t border-ink-primary/20 pt-4 mt-4 w-full">
      &ldquo;{quote.q}&rdquo; <span className="not-italic font-mono text-[10px] uppercase tracking-[0.1em]">({quote.a})</span>
    </p>
  );
}
