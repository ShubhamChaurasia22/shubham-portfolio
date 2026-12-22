import { NextResponse } from "next/server";

export const revalidate = 1800; // Cache 30 min on free tier

interface GhRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
}

export async function GET() {
  const ghUser = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "shubhamchaurasia22";
  const wRaw = process.env.NEXT_PUBLIC_WAKATIME_USER || "";
  const wUser = wRaw.replace(/^https?:\/\/wakatime\.com\/@?/i, "").replace(/\/$/, "");

  const result: {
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
  } = {
    github: null,
    wakatime: null,
  };

  // 1. Live GitHub stats — filter out EVERY 0-value metric!
  try {
    const [pRes, rRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(ghUser)}`, {
        next: { revalidate: 1800 },
        headers: { Accept: "application/vnd.github+json" },
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(ghUser)}/repos?sort=updated&per_page=30`, {
        next: { revalidate: 1800 },
        headers: { Accept: "application/vnd.github+json" },
      }),
    ]);

    if (pRes.ok && rRes.ok) {
      const profile = await pRes.json();
      const repos = ((await rRes.json()) as GhRepo[]).filter((r) => !r.fork);
      const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
      const totalForks = repos.reduce((s, r) => s + (r.forks_count || 0), 0);

      const rawStats = [
        { label: "Public Repos", value: Number(profile.public_repos || 0) },
        { label: "Followers", value: Number(profile.followers || 0) },
        { label: "Total Stars", value: totalStars },
        { label: "Total Forks", value: totalForks },
        { label: "Following", value: Number(profile.following || 0) },
      ].filter((s) => s.value > 0); // ZERO values strictly hidden!

      const langCounts = new Map<string, number>();
      for (const r of repos) {
        if (r.language) langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
      }
      const totalLangRepos = Array.from(langCounts.values()).reduce((a, b) => a + b, 0);
      const languages = Array.from(langCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([name, count]) => ({
          name,
          count,
          pct: totalLangRepos ? Math.round((count / totalLangRepos) * 100) : 0,
        }))
        .filter((l) => l.pct > 0);

      result.github = {
        username: ghUser,
        profileUrl: profile.html_url || `https://github.com/${ghUser}`,
        stats: rawStats,
        languages,
        recentRepos: repos.slice(0, 4).map((r) => ({
          name: r.name,
          url: r.html_url,
          language: r.language,
          stars: r.stargazers_count,
        })),
      };
    }
  } catch {
    // Graceful skip
  }

  // 2. Live WakaTime rich stats
  if (wUser) {
    const badgeUrl = `https://wakatime.com/badge/user/${encodeURIComponent(wUser)}.svg`;
    try {
      const [statsRes, allTimeRes] = await Promise.all([
        fetch(`https://wakatime.com/api/v1/users/${encodeURIComponent(wUser)}/stats/last_7_days`, {
          next: { revalidate: 1800 },
        }),
        fetch(`https://wakatime.com/api/v1/users/${encodeURIComponent(wUser)}/all_time_since_today`, {
          next: { revalidate: 1800 },
        }),
      ]);

      const statsJson = statsRes.ok ? (await statsRes.json())?.data : null;
      const allTimeJson = allTimeRes.ok ? (await allTimeRes.json())?.data : null;

      result.wakatime = {
        userId: wUser,
        range: "Last 7 Days",
        totalText: statsJson?.human_readable_total_including_other_language || statsJson?.human_readable_total || null,
        dailyAvgText: statsJson?.human_readable_daily_average_including_other_language || statsJson?.human_readable_daily_average || null,
        allTimeText: allTimeJson?.text || null,
        languages: Array.isArray(statsJson?.languages)
          ? statsJson.languages
              .filter((l: { percent: number }) => l.percent >= 1)
              .slice(0, 6)
              .map((l: { name: string; text: string; percent: number }) => ({
                name: l.name,
                text: l.text,
                pct: Math.round(l.percent),
              }))
          : [],
        editors: Array.isArray(statsJson?.editors)
          ? statsJson.editors
              .filter((e: { percent: number }) => e.percent >= 1)
              .slice(0, 4)
              .map((e: { name: string; text: string; percent: number }) => ({
                name: e.name,
                text: e.text,
                pct: Math.round(e.percent),
              }))
          : [],
        badgeUrl,
      };
    } catch {
      result.wakatime = {
        userId: wUser,
        range: "All Time",
        totalText: null,
        dailyAvgText: null,
        allTimeText: null,
        languages: [],
        editors: [],
        badgeUrl,
      };
    }
  }

  return NextResponse.json(result);
}
