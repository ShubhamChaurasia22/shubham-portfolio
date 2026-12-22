"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

export function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Skip continuous RAF smooth-scroll on touch/mobile devices for 100 Lighthouse Performance
    if (!window.matchMedia("(pointer: fine)").matches || window.innerWidth < 1024) return;

    let cancelled = false;
    let rafId = 0;

    const init = () => {
      import("lenis").then(({ default: LenisCtor }) => {
        if (cancelled) return;
        const lenis = new LenisCtor({
          duration: 0.75,
          smoothWheel: true,
        });
        lenisRef.current = lenis;

        const raf = (time: number) => {
          lenis.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);
      });
    };

    const timer = window.setTimeout(init, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Immediately snap to top on route change so Lenis never slows down navigation
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname]);

  return null;
}
