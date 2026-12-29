"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { captureAttribution, trackEvent } from "@/lib/analytics";

const SCROLL_MILESTONES = [25, 50, 75, 90];

export function AnalyticsTracker() {
  const pathname = usePathname();
  const firedDepthsRef = useRef<Set<number>>(new Set());

  // 1. Capture landing attribution + fire clean virtual_page_view on every route change
  useEffect(() => {
    if (!pathname) return;
    if (pathname.startsWith("/battleworld") || pathname.startsWith("/secret-war")) return;

    firedDepthsRef.current = new Set();
    const attr = captureAttribution();

    // Wait one animation frame so Next.js updates document.title before pushing
    const raf = window.requestAnimationFrame(() => {
      trackEvent("virtual_page_view", {
        page_path: pathname,
        page_title: document.title,
        traffic_referrer: attr?.referrer ?? "(direct)",
        landing_path: attr?.landing_path ?? pathname,
      });
    });

    return () => window.cancelAnimationFrame(raf);
  }, [pathname]);

  // 2. Scroll Depth Milestones (25%, 50%, 75%, 90%) — throttled to save CPU
  useEffect(() => {
    if (!pathname) return;
    let timeoutId: number | null = null;

    const measure = () => {
      timeoutId = null;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 120) return;
      const pct = Math.round((window.scrollY / scrollable) * 100);

      for (const m of SCROLL_MILESTONES) {
        if (pct >= m && !firedDepthsRef.current.has(m)) {
          firedDepthsRef.current.add(m);
          trackEvent("scroll_depth", {
            percent_scrolled: m,
          });
        }
      }
    };

    const onScroll = () => {
      if (timeoutId !== null) return;
      timeoutId = window.setTimeout(measure, 180);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  // 3. Global Click Tracking (Resume PDF, Cal.com, Email/Phone, Outbound Projects)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href") || "";
      const label = (anchor.textContent || anchor.getAttribute("aria-label") || "").trim().slice(0, 80);

      if (href.includes("/api/resume") || anchor.hasAttribute("download")) {
        trackEvent("resume_download", { link_text: label || "Resume PDF" });
        return;
      }

      if (href.includes("cal.com/")) {
        const duration = href.includes("30min") ? "30min" : "15min";
        trackEvent("cal_booking_click", {
          booking_duration: duration,
          destination_url: href,
        });
        return;
      }

      if (href.startsWith("mailto:") || href.startsWith("tel:")) {
        trackEvent("direct_contact_click", {
          contact_type: href.startsWith("mailto:") ? "email" : "phone",
        });
        return;
      }

      if (href.startsWith("/projects/")) {
        const slug = href.replace("/projects/", "").split(/[?#]/)[0];
        trackEvent("project_card_click", {
          project_slug: slug,
          link_text: label,
        });
        return;
      }

      if (href.startsWith("http") && !href.includes(window.location.hostname)) {
        let domain = href;
        try {
          domain = new URL(href).hostname.replace(/^www\./, "");
        } catch {
          // ignore
        }
        trackEvent("outbound_click", {
          outbound_domain: domain,
          destination_url: href,
          link_text: label,
        });
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // 4. Engaged Time Milestones (30s, 60s, 120s — skips hidden tabs, 0% idle loop)
  useEffect(() => {
    if (!pathname) return;
    if (pathname.startsWith("/battleworld") || pathname.startsWith("/secret-war")) return;

    const milestones = [30, 60, 120];
    const timers = milestones.map((sec) =>
      window.setTimeout(() => {
        if (!document.hidden) {
          trackEvent("engaged_time_milestone", { seconds_engaged: sec });
        }
      }, sec * 1000)
    );

    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [pathname]);

  return null;
}
