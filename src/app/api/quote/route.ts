import { NextResponse } from "next/server";

export const revalidate = 86400; // Refresh once per day

const FALLBACK_QUOTES = [
  { q: "First, solve the problem. Then, write the code.", a: "John Johnson" },
  { q: "Simplicity is prerequisite for reliability.", a: "Edsger W. Dijkstra" },
  { q: "Make it work, make it right, make it fast.", a: "Kent Beck" },
  { q: "Weeks of coding can save you hours of planning.", a: "Engineering Proverb" },
];

export async function GET() {
  try {
    const res = await fetch("https://zenquotes.io/api/today", {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json) && json[0]?.q) {
        return NextResponse.json(
          { q: json[0].q, a: json[0].a || "Unknown" },
          {
            headers: {
              "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
            },
          }
        );
      }
    }
  } catch {
    // Fallback below
  }

  const pick = FALLBACK_QUOTES[new Date().getDate() % FALLBACK_QUOTES.length];
  return NextResponse.json(pick, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
