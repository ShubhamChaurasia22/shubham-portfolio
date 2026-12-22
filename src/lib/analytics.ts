"use client";

export interface AttributionData {
  source: string;
  medium: string;
  campaign: string;
  referrer: string;
  landing_path: string;
}

const ATTR_KEY = "dz_session_attribution";

function isTrackableEnvironment(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.startsWith("192.168.") ||
    host.startsWith("10.")
  ) {
    return false;
  }
  const path = window.location.pathname;
  if (path.startsWith("/battleworld") || path.startsWith("/secret-war")) {
    return false;
  }
  return true;
}

function inferReferrerSource(ref: string): { source: string; medium: string } {
  if (!ref) return { source: "direct", medium: "(none)" };
  try {
    const u = new URL(ref);
    const h = u.hostname.toLowerCase();
    if (h.includes("google.")) return { source: "google", medium: "organic" };
    if (h.includes("bing.")) return { source: "bing", medium: "organic" };
    if (h.includes("linkedin.") || h.includes("lnkd.in")) {
      return { source: "linkedin", medium: "social" };
    }
    if (h.includes("github.com")) return { source: "github", medium: "referral" };
    if (h.includes("twitter.com") || h.includes("x.com") || h.includes("t.co")) {
      return { source: "x_twitter", medium: "social" };
    }
    if (h.includes("instagram.")) return { source: "instagram", medium: "social" };
    if (h.includes("whatsapp.") || h.includes("wa.me")) {
      return { source: "whatsapp", medium: "social" };
    }
    return { source: h.replace(/^www\./, ""), medium: "referral" };
  } catch {
    return { source: "direct", medium: "(none)" };
  }
}

export function captureAttribution(): AttributionData | null {
  if (typeof window === "undefined") return null;

  try {
    const existing = window.sessionStorage.getItem(ATTR_KEY);
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source")?.trim();
    const utmMedium = params.get("utm_medium")?.trim();
    const utmCampaign = params.get("utm_campaign")?.trim();

    if (existing && !utmSource) {
      return JSON.parse(existing) as AttributionData;
    }

    const ref = document.referrer || "";
    const inferred = inferReferrerSource(ref);

    const data: AttributionData = {
      source: utmSource || (params.get("gclid") ? "google" : inferred.source),
      medium: utmMedium || (params.get("gclid") ? "cpc" : inferred.medium),
      campaign: utmCampaign || (params.get("ref") ? `ref_${params.get("ref")}` : "(organic_or_direct)"),
      referrer: ref || "(direct)",
      landing_path: window.location.pathname || "/",
    };

    window.sessionStorage.setItem(ATTR_KEY, JSON.stringify(data));
    return data;
  } catch {
    return null;
  }
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  eventName: string,
  params: Record<string, string | number | boolean | undefined> = {}
) {
  if (!isTrackableEnvironment()) return;

  const attr = captureAttribution();
  const payload: Record<string, unknown> = {
    event: eventName,
    page_path: window.location.pathname,
    page_title: document.title || "Shubham Chaurasia Portfolio",
    page_location: window.location.href,
    traffic_source: attr?.source ?? "direct",
    traffic_medium: attr?.medium ?? "(none)",
    traffic_campaign: attr?.campaign ?? "(organic_or_direct)",
    ...params,
  };

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
  }
}
