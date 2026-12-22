"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Clock, Code2, GitBranch } from "lucide-react";

interface DevStatsPayload {
  github: {
    username: string;
    profileUrl: string;
    stats: { label: string; value: number }[];
    languages: { name: string; count: number; pct: number }[];
    recentRepos: { name: string; url: string; language: string | null; stars: number }[];
  } | null;
  wakatime: {
    userId: string;
    range: string;
    totalText: string | null;
    dailyAvgText: string | null;
    allTimeText: string | null;
    languages: { name: string; text: string; pct: number }[];
    editors: { name: string; text: string; pct: number }[];
    badgeUrl: string;
  } | null;
}

export function DevStatsStrip() {
  const [data, setData] = useState<DevStatsPayload | null>(null);

  useEffect(() => {
    fetch("/api/dev-stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j) setData(j);
      })
      .catch(() => {});
  }, []);

  if (!data || (!data.github && !data.wakatime)) return null;

  return (
    <div className="space-y-8">
      <p className="text-pin text-accent-press inline-flex items-center gap-2">
        <Code2 className="h-4 w-4" /> LIVE CODING &amp; GITHUB TELEMETRY
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GITHUB LIVE CARD (ZERO VALUES HIDDEN!) */}
        {data.github && (
          <div className="border border-ink-primary bg-paper-alt p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-ink-primary/25 pb-3">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-ink-primary" />
                <span className="font-editorial font-bold text-2xl">
                  @{data.github.username}
                </span>
              </div>
              <a
                href={data.github.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-pin text-ink-muted hover:text-ink-black inline-flex items-center gap-1"
              >
                GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {data.github.stats.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {data.github.stats.map((s) => (
                  <div key={s.label} className="border border-ink-primary/40 bg-paper-base p-3">
                    <p className="font-display text-4xl leading-none text-ink-black">{s.value}</p>
                    <p className="text-[10px] font-mono uppercase text-ink-muted mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            {data.github.languages.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-ink-muted">
                  Top Languages (Live Repos)
                </p>
                {data.github.languages.map((l) => (
                  <div key={l.name} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-ink-primary">{l.name}</span>
                      <span className="text-ink-muted">{l.pct}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-paper-base border border-ink-primary/30">
                      <div className="h-full bg-ink-primary" style={{ width: `${l.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {data.github.recentRepos.length > 0 && (
              <div className="pt-2 border-t border-ink-primary/25 space-y-1.5">
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-ink-muted">
                  Recently Active
                </p>
                <div className="flex flex-wrap gap-2">
                  {data.github.recentRepos.map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] font-mono border border-ink-primary/50 bg-paper-base px-2.5 py-1 hover:bg-ink-primary hover:text-paper-base transition-colors"
                    >
                      {repo.name}
                      {repo.language ? ` · ${repo.language}` : ""}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* WAKATIME RICH CODING CARD */}
        {data.wakatime && (
          <div className="border border-ink-primary bg-paper-alt p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-ink-primary/25 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent-press" />
                <span className="font-editorial font-bold text-2xl">WakaTime Activity</span>
              </div>
              <span className="text-[10px] font-mono uppercase text-ink-muted">
                {data.wakatime.range}
              </span>
            </div>

            {(data.wakatime.totalText || data.wakatime.dailyAvgText || data.wakatime.allTimeText) ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {data.wakatime.totalText && (
                  <div className="border border-ink-primary/40 bg-paper-base p-3">
                    <p className="font-display text-2xl leading-tight text-ink-black">
                      {data.wakatime.totalText}
                    </p>
                    <p className="text-[10px] font-mono uppercase text-ink-muted mt-1">Last 7 Days</p>
                  </div>
                )}
                {data.wakatime.dailyAvgText && (
                  <div className="border border-ink-primary/40 bg-paper-base p-3">
                    <p className="font-display text-2xl leading-tight text-ink-black">
                      {data.wakatime.dailyAvgText}
                    </p>
                    <p className="text-[10px] font-mono uppercase text-ink-muted mt-1">Daily Avg</p>
                  </div>
                )}
                {data.wakatime.allTimeText && (
                  <div className="border border-ink-primary/40 bg-paper-base p-3">
                    <p className="font-display text-2xl leading-tight text-accent-press">
                      {data.wakatime.allTimeText}
                    </p>
                    <p className="text-[10px] font-mono uppercase text-ink-muted mt-1">All Time</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-ink-primary/30 bg-paper-base p-4 space-y-2">
                <img src={data.wakatime.badgeUrl} alt="WakaTime badge" loading="lazy" />
                <p className="text-[11px] text-ink-muted">
                  Enable &ldquo;Display languages/coding activity publicly&rdquo; in WakaTime
                  Settings to unlock the full breakdown bars here.
                </p>
              </div>
            )}

            {data.wakatime.languages.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-ink-muted">
                  Languages Logged
                </p>
                {data.wakatime.languages.map((l) => (
                  <div key={l.name} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-ink-primary">{l.name}</span>
                      <span className="text-ink-muted">
                        {l.text} ({l.pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-paper-base border border-ink-primary/30">
                      <div className="h-full bg-accent-press" style={{ width: `${l.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {data.wakatime.editors.length > 0 && (
              <div className="pt-2 border-t border-ink-primary/25 flex flex-wrap gap-2">
                {data.wakatime.editors.map((ed) => (
                  <span
                    key={ed.name}
                    className="text-[10px] font-mono border border-ink-primary/40 bg-paper-base px-2.5 py-1"
                  >
                    {ed.name}: {ed.pct}%
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
