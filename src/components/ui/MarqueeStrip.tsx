"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Viewport-aware marquee: pauses CSS animation automatically when scrolled
 * off-screen or when the browser tab is hidden (0% idle CPU/GPU usage).
 */
export function MarqueeStrip({ items }: { items: string[] }) {
  const containerRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    let inView = true;
    const sync = () => setActive(inView && !document.hidden);

    const observer = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        sync();
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      aria-label="Featured projects marquee"
      className="border-y-2 border-ink-primary bg-paper-alt overflow-hidden py-3"
    >
      <div
        className="animate-marquee items-center font-display text-3xl sm:text-4xl uppercase tracking-wide text-ink-black"
        style={{ animationPlayState: active ? "running" : "paused" }}
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            className="flex shrink-0 items-center gap-10 pr-10"
          >
            {items.map((name) => (
              <span
                key={`${dup}-${name}`}
                className="inline-flex items-center gap-10 whitespace-nowrap"
              >
                <span>{name}</span>
                <span aria-hidden className="h-2 w-2 rounded-full bg-accent-press shrink-0" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
