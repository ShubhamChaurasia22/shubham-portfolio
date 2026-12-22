"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import FingerprintJS from "@fingerprintjs/fingerprintjs";

const STORAGE_KEY = "dz_visitor_key";

/**
 * Generates/retrieves a privacy-safe anonymous visitor key combining
 * a first-party UUID with an OSS FingerprintJS hash (hashed client-side).
 */
export async function getOrCreateVisitorKey(): Promise<string> {
  if (typeof window === "undefined") return "server";
  const cached = window.localStorage.getItem(STORAGE_KEY);
  if (cached) return cached;

  try {
    const fp = await FingerprintJS.load();
    const result = await fp.get();
    const uuid =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID().slice(0, 8)
        : Math.random().toString(36).slice(2, 10);
    const key = `dz_${result.visitorId.slice(0, 16)}_${uuid}`;
    window.localStorage.setItem(STORAGE_KEY, key);
    return key;
  } catch {
    const fallback = `dz_local_${Date.now().toString(36)}`;
    window.localStorage.setItem(STORAGE_KEY, fallback);
    return fallback;
  }
}

export function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastTrackedRef.current === pathname) return;
    if (typeof window !== "undefined") {
      const host = window.location.hostname;
      if (host === "localhost" || host === "127.0.0.1" || host === "::1") return;
    }
    lastTrackedRef.current = pathname;

    let cancelled = false;
    getOrCreateVisitorKey().then((visitorKey) => {
      if (cancelled) return;
      const deviceHint =
        typeof window !== "undefined"
          ? `${window.innerWidth < 768 ? "mobile" : "desktop"}`
          : "unknown";

      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorKey,
          path: pathname,
          referrer: document.referrer || null,
          deviceHint,
        }),
      }).catch(() => {
        // Silent fail — never interrupt user navigation
      });
    });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}
