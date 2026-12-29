import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { experiences, projects, skillGroups, achievements } from "@/data/portfolio";
import { checkRateLimit } from "@/lib/rate-limit";
import { withCircuitBreaker } from "@/lib/circuit-breaker";

interface MatchResult {
  score: number;
  verdict: string;
  matchedSkills: string[];
  relevantProjects: { name: string; why: string }[];
  tailoredPitch: string;
  honestGaps: string[];
  source: "groq" | "local";
}

function buildContext(): string {
  const allSkills = skillGroups.flatMap((g) => g.items).join(", ");
  const expSummary = experiences
    .map((e) => `${e.role} at ${e.company} (${e.period}): ${e.summary} ${e.highlights.join(" ")}`)
    .join("\n");
  const projSummary = projects
    .map((p) => `${p.name} (${p.ownership}): ${p.summary} Features: ${(p.features ?? []).join(", ")}. Stack: ${p.stack.join(", ")}.`)
    .join("\n");

  return `Candidate: ${siteConfig.owner.fullName}
Experience: 5+ years
Headline: ${siteConfig.owner.role}
All Skills: ${allSkills}
Achievements: ${achievements.map((a) => `${a.title} (${a.org})`).join(", ")}
Work History:\n${expSummary}
Projects:\n${projSummary}`;
}

function localMatch(jd: string): MatchResult {
  const lower = jd.toLowerCase();
  const allSkills = skillGroups.flatMap((g) => g.items);
  const matched = allSkills.filter((skill) => {
    const token = skill.toLowerCase().replace(/\s*\(.*?\)\s*/g, "").trim();
    if (token.length < 2) return false;
    return lower.includes(token);
  });

  const uniqueMatched = Array.from(new Set(matched)).slice(0, 12);
  const score = Math.min(96, Math.max(58, 52 + uniqueMatched.length * 4));

  const rel: { name: string; why: string }[] = [];
  if (lower.includes("sfcc") || lower.includes("sfra") || lower.includes("commerce") || lower.includes("ecommerce")) {
    rel.push({
      name: "PopSockets",
      why: "Built Filter Flyout, Search Flyout, Bundle Journey, Build Your Kit, Upsells, Weglot & CWV on global SFCC storefronts.",
    });
    rel.push({
      name: "Stanley Black & Decker",
      why: "Built eDealer from scratch across 12 sites with warranty module & cart flyout (+14% monthly revenue).",
    });
  }
  if (lower.includes("next") || lower.includes("ai") || lower.includes("supabase") || lower.includes("seo")) {
    rel.push({
      name: "PicSzn",
      why: "Live AI prompt platform (4K+ active users) built with Next.js 15, Supabase, Gemini AI, GA4 & GSC.",
    });
  }
  if (lower.includes("react") || lower.includes("typescript") || lower.includes("dashboard") || lower.includes("hr")) {
    rel.push({
      name: "Octo",
      why: "Scheduling & Core HR app built with Next.js 15, React 19, TanStack Query, Radix UI & Zod.",
    });
  }
  if (rel.length === 0) {
    rel.push(
      { name: "PopSockets", why: "Production frontend, Core Web Vitals, accessibility, and merchandising systems." },
      { name: "PicSzn", why: "Founder-built full-stack Next.js 15 + AI platform with 4K+ active users." }
    );
  }

  return {
    score,
    verdict:
      score >= 82
        ? "Strong Match"
        : score >= 70
        ? "Solid Match"
        : "Partial Match (Strong Transferable Base)",
    matchedSkills: uniqueMatched.length > 0 ? uniqueMatched : ["React.js", "Next.js 15", "TypeScript", "SFCC"],
    relevantProjects: rel.slice(0, 3),
    tailoredPitch:
      "Shubham brings 5+ years shipping high-traffic SFCC storefronts (PopSockets, Stanley Black & Decker, Richemont, Build-A-Bear) alongside founder-level Next.js 15 & AI product ownership (PicSzn, 4K+ active users). He prioritizes root-cause fixes, fast Core Web Vitals, and clean execution.",
    honestGaps: [
      "Verify any niche cloud/backend tools in the JD during a quick 15-minute intro call.",
    ],
    source: "local",
  };
}

export async function POST(req: Request) {
  try {
    const rl = await checkRateLimit(req, {
      keyPrefix: "job-match",
      limit: 8,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: `Rate limit reached. Try again in ${rl.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const jobDescription = String(body?.jobDescription ?? "").trim().slice(0, 5000);

    if (jobDescription.length < 20) {
      return NextResponse.json(
        { ok: false, error: "Please paste a bit more of the job description (at least 20 characters)." },
        { status: 400 }
      );
    }

    const groqKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";

    if (groqKey) {
      try {
        const res = await withCircuitBreaker(
          "groq_job_match",
          (signal) =>
            fetch("https://api.groq.com/openai/v1/chat/completions", {
              method: "POST",
              signal,
              headers: {
                Authorization: `Bearer ${groqKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model,
                temperature: 0.2,
                max_tokens: 650,
                messages: [
                  {
                    role: "system",
                    content:
                      'You are an honest, concise recruiter-fit analyzer. Compare the Job Description ONLY against the candidate resume below. NEVER fabricate skills. Return ONLY valid JSON with exact shape: {"score":number(0-100),"verdict":"short phrase","matchedSkills":["..."],"relevantProjects":[{"name":"...","why":"one crisp sentence"}],"tailoredPitch":"2-3 natural human sentences without long dashes","honestGaps":["short honest note"]}.\n\n' +
                      buildContext(),
                  },
                  {
                    role: "user",
                    content: `Analyze fit for this job description:\n${jobDescription}`,
                  },
                ],
              }),
            }).then((r) => {
              if (!r.ok) throw new Error(`Groq HTTP ${r.status}`);
              return r;
            }),
          { failureThreshold: 3, cooldownMs: 60_000, timeoutMs: 9_000 }
        );

        if (res.ok) {
          const data = await res.json();
          const raw = data?.choices?.[0]?.message?.content?.trim() || "";
          const match = raw.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (typeof parsed?.score === "number" && parsed?.tailoredPitch) {
              return NextResponse.json({
                ok: true,
                result: {
                  score: Math.max(0, Math.min(100, Math.round(parsed.score))),
                  verdict: String(parsed.verdict || "Evaluated Fit"),
                  matchedSkills: Array.isArray(parsed.matchedSkills)
                    ? parsed.matchedSkills.map(String).slice(0, 12)
                    : [],
                  relevantProjects: Array.isArray(parsed.relevantProjects)
                    ? parsed.relevantProjects.slice(0, 3).map((p: { name?: string; why?: string }) => ({
                        name: String(p?.name || ""),
                        why: String(p?.why || ""),
                      }))
                    : [],
                  tailoredPitch: String(parsed.tailoredPitch),
                  honestGaps: Array.isArray(parsed.honestGaps)
                    ? parsed.honestGaps.map(String).slice(0, 3)
                    : [],
                  source: "groq",
                },
              });
            }
          }
        }
      } catch {
        // Fallback cleanly to local matcher
      }
    }

    return NextResponse.json({ ok: true, result: localMatch(jobDescription) });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not analyze job description." }, { status: 500 });
  }
}
