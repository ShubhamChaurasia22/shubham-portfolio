"use client";

import { useEffect, useState } from "react";

/**
 * Tiny newspaper masthead dateline showing live IST clock + Open-Meteo weather.
 * Free, zero API key required. Falls back gracefully to IST clock if offline.
 */
export function LiveDateline() {
  const [time, setTime] = useState<string>("");
  const [temp, setTemp] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setTime(`${formatted} IST`);
      } catch {
        setTime("IST");
      }
    };
    tick();
    const id = window.setInterval(tick, 60000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  useEffect(() => {
    try {
      const cached = window.sessionStorage.getItem("dz_weather_cache");
      if (cached) {
        const parsed = JSON.parse(cached) as { temp: number; ts: number };
        if (Date.now() - parsed.ts < 15 * 60 * 1000) {
          setTemp(parsed.temp);
          return;
        }
      }
    } catch {
      // ignore
    }

    const id = window.setTimeout(() => {
      // Lucknow coordinates (India) — free keyless Open-Meteo API
      fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=26.8467&longitude=80.9462&current=temperature_2m&timezone=Asia%2FKolkata"
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          const t = j?.current?.temperature_2m;
          if (typeof t === "number") {
            const rounded = Math.round(t);
            setTemp(rounded);
            try {
              window.sessionStorage.setItem(
                "dz_weather_cache",
                JSON.stringify({ temp: rounded, ts: Date.now() })
              );
            } catch {
              // ignore
            }
          }
        })
        .catch(() => {});
    }, 1800);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="hidden md:flex items-center gap-2 text-pin text-ink-muted whitespace-nowrap">
      <span>IN{temp !== null ? ` · ${temp}°C` : ""}</span>
      {time && (
        <>
          <span aria-hidden>/</span>
          <span>{time}</span>
        </>
      )}
    </div>
  );
}
