"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const next = window.scrollY > 480;
        setVisible((prev) => (prev === next ? prev : next));
      });
    };
    setVisible(window.scrollY > 480);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll back to top"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center justify-center border-2 border-ink-primary bg-paper-base p-2.5 text-ink-primary shadow-md hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
