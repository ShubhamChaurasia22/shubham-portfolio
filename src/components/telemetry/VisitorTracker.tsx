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

function isLocalDevHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "::1" ||
    h === "0.0.0.0" ||
    h.endsWith(".local") ||
    h.startsWith("192.168.") ||
    h.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
  );
}

export function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastTrackedRef.current === pathname) return;
    if (pathname.startsWith("/battleworld") || pathname.startsWith("/secret-war")) return;
    if (process.env.NODE_ENV === "development") return;
    if (typeof window !== "undefined") {
      if (isLocalDevHost(window.location.hostname)) return;
      if (navigator.webdriver || /bot|crawler|spider|headless|lighthouse/i.test(navigator.userAgent)) {
        return;
      }
    }
    lastTrackedRef.current = pathname;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      getOrCreateVisitorKey().then((visitorKey) => {
        if (cancelled) return;
        const deviceHint =
          typeof window !== "undefined"
            ? `${window.innerWidth < 768 ? "mobile" : "desktop"}`
            : "unknown";
        const tz =
          typeof Intl !== "undefined"
            ? Intl.DateTimeFormat().resolvedOptions().timeZone
            : "";

        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visitorKey,
            path: pathname,
            referrer: document.referrer || null,
            deviceHint,
            tz,
          }),
        }).catch(() => {
          // Silent fail — never interrupt user navigation
        });
      });
    }, 2500);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}
