"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Zero-CPU scroll reset on route changes.
 * Uses native browser compositor scrolling instead of an idle requestAnimationFrame loop.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname]);

  return null;
}
