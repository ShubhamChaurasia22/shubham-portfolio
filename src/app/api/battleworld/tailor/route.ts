import { NextResponse } from "next/server";
import {
  getBattleworldAdminClient,
  isBattleworldAuthorized,
} from "@/lib/battleworld-auth";
import { siteConfig } from "@/config/site";
import { experiences, projects, skillGroups, achievements } from "@/data/portfolio";
import { withCircuitBreaker } from "@/lib/circuit-breaker";
import { buildLatexCv, detectCvChanges } from "@/lib/latex-cv";

export interface TailoredPackage {
  baseAtsScore: number;
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  tailoredSummary: string;
  tailoredHighlights: string[];
  coverLetter: string;
  latexSource: string;
  cvChanged: boolean;
  cvChangeReason: string;
  provider: "cloudflare-ai" | "groq" | "local-ats";
}

function buildCandidateProfile(): string {
  const skills = skillGroups.map((g) => `${g.category}: ${g.items.join(", ")}`).join("\n");
  const exp = experiences
    .map((e) => `${e.role} @ ${e.company} (${e.period}): ${e.highlights.join(" | ")}`)
    .join("\n");
  const proj = projects
    .map((p) => `${p.name} (${p.ownership}): ${p.summary} Stack: ${p.stack.join(", ")}`)
    .join("\n");
  return `Name: ${siteConfig.owner.fullName}
Role: ${siteConfig.owner.role} (5+ years)
Email: ${siteConfig.contact.email} | Phone: ${siteConfig.contact.phone} | Portfolio: https://www.imshubham.in
Skills:\n${skills}
Experience:\n${exp}
Projects:\n${proj}
Awards: ${achievements.map((a) => `${a.title} (${a.org})`).join(", ")}`;
}

function localFallbackTailor(title: string, company: string, description: string): TailoredPackage {
  const allSkills = skillGroups.flatMap((g) => g.items);
  const lower = `${title} ${description}`.toLowerCase();

  const matched = Array.from(
    new Set(
      allSkills.filter((s) => {
        const clean = s.toLowerCase().replace(/\s*\(.*?\)\s*/g, "").trim();
        return clean.length >= 2 && lower.includes(clean);
      })
    )
  ).slice(0, 12);

  const missingCandidates = [
    "GraphQL",
    "Docker",
    "Kubernetes",
    "AWS",
    "Playwright",
    "Jest",
    "Redux",
    "Vue",
    "Angular",
    "Shopify",
  ].filter((k) => lower.includes(k.toLowerCase()) && !matched.some((m) => m.toLowerCase().includes(k.toLowerCase())));

  const baseAtsScore = Math.min(78, Math.max(48, 44 + matched.length * 3));
  const atsScore = Math.min(97, Math.max(baseAtsScore + 18, 86 + Math.min(10, matched.length)));
  const isSfcc = /sfcc|salesforce commerce|sfra|pwa kit|ecommerce|e-commerce/i.test(lower);
  const kwPhrase = matched.slice(0, 6).join(", ") || "React, Next.js 15, TypeScript, SFCC";

  const tailoredSummary = isSfcc
    ? `Senior Full-Stack SFCC Developer with 5+ years delivering high-converting ${title} and Salesforce Commerce Cloud (${kwPhrase}) storefronts for PopSockets, Stanley Black & Decker (12 sites, +14% monthly revenue), Richemont, and Build-A-Bear, alongside Next.js 15 and TypeScript ownership.`
    : `Senior Frontend & Full-Stack Engineer with 5+ years tailored for ${title} at ${company}, specializing in ${kwPhrase}, Core Web Vitals, accessibility, and enterprise storefronts (PopSockets, Stanley Black & Decker, Merkle) plus PicSzn (4K+ active users), Octo, BYOP, and Open Corporate Skills.`;

  const tailoredHighlights = isSfcc
    ? [
        "PopSockets (SFCC): Built Filter Flyout, Search Flyout, Bundle Journey, Build Your Kit, Product Set, Pre/Post-Purchase Upsells, Weglot localization, and Core Web Vitals.",
        "HCL Tech — Stanley Black & Decker & Richemont: Architected eDealer across 12 sites; launched warranty & cart flyouts driving a 14% monthly revenue lift.",
        "Merkle (Dentsu): Delivered 3 end-to-end SFRA/PWA Kit storefronts (Build-A-Bear, Wacky Willy, Fairliar, G/FORE) with 40% performance improvement and High Climb Award.",
        "PicSzn (Founder): Built Next.js 15, Supabase, PostgreSQL & Gemini AI platform serving 4K+ active users with automated SEO/AEO/GEO.",
        "Open Corporate Skills (OSS): Authored 51 production Agent Skills (SKILL.md) for Claude, Codex, Antigravity & Cursor.",
      ]
    : [
        "PicSzn (Founder): Architected full-stack Next.js 15, React 19, TypeScript, Supabase & PostgreSQL platform now serving 4K+ active users.",
        "PopSockets: Engineered high-conversion UI systems (Filter/Search Flyouts, Bundle Journey, Build Your Kit, Upsells) and Core Web Vitals optimization.",
        "Octo & BYOP: Built real-time scheduling/HR dashboards (TanStack Query, Radix UI, Zod) and Pan-India pharmacy compliance SaaS.",
        "HCL Tech & Merkle: Led frontend architecture across 12+ enterprise storefronts with 40% faster load times and High Climb Award recognition.",
        "Open Corporate Skills: Published 51 open-source Agent Skills (Apache 2.0) with strict prompt-injection and read-only safety guardrails.",
      ];

  const coverLetter = `Hi ${company} Hiring Team,

I am applying for the ${title} role at ${company}. Over the past 5+ years, I have focused on building fast, conversion-ready web applications and enterprise storefronts across PopSockets, HCL Tech (Stanley Black & Decker, Richemont), and Merkle (Build-A-Bear, Wacky Willy, Fairliar, G/FORE).

Beyond client engineering, I founded PicSzn (Next.js 15, TypeScript, Supabase, 4K+ active users), built Octo and BYOP, and published Open Corporate Skills (51 production Agent Skills). I prioritize root-cause architectural fixes over quick patches and measurable Core Web Vitals gains.

I would welcome a quick conversation to discuss how my ${matched.slice(0, 4).join(", ") || "Frontend & SFCC"} experience can support ${company}. My portfolio is at https://www.imshubham.in.

Best regards,
Shubham Chaurasia
${siteConfig.contact.email} | ${siteConfig.contact.phone}`;

  const cvDiff = detectCvChanges(tailoredSummary, tailoredHighlights, `${title} ${description}`);
  const basePkg = {
    baseAtsScore,
    atsScore,
    matchedKeywords: matched.length > 0 ? matched : ["React", "Next.js", "TypeScript", "SFCC"],
    missingKeywords: missingCandidates,
    tailoredSummary,
    tailoredHighlights,
    coverLetter,
    ...cvDiff,
    provider: "local-ats" as const,
  };
  return {
    ...basePkg,
    latexSource: buildLatexCv({ title, company, description }, basePkg),
  };
}

function parseAiJson(
  raw: string,
  title: string,
  company: string,
  description: string
): Omit<TailoredPackage, "provider" | "latexSource" | "cvChanged" | "cvChangeReason"> | null {
  try {
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    if (typeof parsed?.atsScore !== "number" || !parsed?.tailoredSummary || !parsed?.coverLetter) {
      return null;
    }
    const localBase = localFallbackTailor(title, company, description).baseAtsScore;
    const optimized = Math.min(98, Math.max(localBase + 16, Math.round(parsed.atsScore)));
    return {
      baseAtsScore: localBase,
      atsScore: optimized,
      matchedKeywords: Array.isArray(parsed.matchedKeywords) ? parsed.matchedKeywords.slice(0, 12) : [],
      missingKeywords: Array.isArray(parsed.missingKeywords) ? parsed.missingKeywords.slice(0, 8) : [],
      tailoredSummary: String(parsed.tailoredSummary),
      tailoredHighlights: Array.isArray(parsed.tailoredHighlights)
        ? parsed.tailoredHighlights.slice(0, 6).map(String)
        : [],
      coverLetter: String(parsed.coverLetter),
    };
  } catch {
    return null;
  }
}

async function fetchDescriptionFromUrl(url: string): Promise<string> {
  if (!/^https?:\/\//i.test(url)) return "";
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(4000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BattleworldJobRadar/1.0)" },
    });
    if (!res.ok) return "";
    const html = await res.text();
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 3500);
  } catch {
    return "";
  }
}

export async function POST(req: Request) {
  if (!(await isBattleworldAuthorized(req))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const jobId = body?.jobId ? String(body.jobId) : null;
    const title = String(body?.title || "").trim().slice(0, 180);
    const company = String(body?.company || "Enterprise").trim().slice(0, 140);
    const location = String(body?.location || "").trim().slice(0, 120);
    const applyUrl = String(body?.applyUrl || "").trim();
    const rawDesc = String(body?.description || "").trim();
    let description = /^(nan|null|undefined)$/i.test(rawDesc) ? "" : rawDesc.slice(0, 4500);

    if (!title) {
      return NextResponse.json(
        { ok: false, error: "Job title is required." },
        { status: 400 }
      );
    }

    if (description.length < 25 && applyUrl) {
      const scraped = await fetchDescriptionFromUrl(applyUrl);
      if (scraped.length >= 40) description = scraped;
    }

    if (!description) {
      description = `Role: ${title} at ${company}${location ? ` (${location})` : ""}. Tailor resume and cover letter for ${title} responsibilities and core technical requirements.`;
    }

    const systemPrompt = `You are an expert ATS Resume & Cover Letter strategist.
Compare the candidate's REAL profile against the target Job Description.
STRICT RULES:
- Use ONLY verified facts, companies, metrics, and skills from the candidate profile. NEVER invent roles or fake metrics.
- Keep output minimal and token-efficient: the LaTeX template keeps Experience, Projects, Skills, and Achievements unchanged, injecting ONLY tailoredSummary and 1 lead highlight.
- Human, direct tone (no AI buzzwords, no em-dashes).
- Return ONLY valid JSON (no markdown fences) with exact keys:
{
  "atsScore": number (0-100),
  "matchedKeywords": string[] (up to 10),
  "missingKeywords": string[] (up to 6),
  "tailoredSummary": string (3 crisp lines aligned to JD keywords),
  "tailoredHighlights": string[] (1-2 concise JD-aligned PopSockets/SFCC highlights),
  "coverLetter": string (3 concise paragraphs signed Shubham Chaurasia)
}

CANDIDATE PROFILE:
${buildCandidateProfile()}`;

    const userPrompt = `TARGET ROLE: ${title} at ${company}\n\nJOB DESCRIPTION:\n${description}`;
    let result: TailoredPackage | null = null;

    // 1. Try Cloudflare Workers AI first (Free Tier: 10,000 Neurons/day)
    const cfAccount = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
    const cfToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
    if (cfAccount && cfToken) {
      try {
        const cfJson = await withCircuitBreaker(
          "cloudflare_ai",
          async (signal) => {
            const cfRes = await fetch(
              `https://api.cloudflare.com/client/v4/accounts/${cfAccount}/ai/run/@cf/meta/llama-3.1-8b-instruct`,
              {
                method: "POST",
                signal,
                headers: {
                  Authorization: `Bearer ${cfToken}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt },
                  ],
                  max_tokens: 550,
                  temperature: 0.2,
                }),
              }
            );
            if (!cfRes.ok) throw new Error(`Cloudflare AI HTTP ${cfRes.status}`);
            return cfRes.json();
          },
          { failureThreshold: 3, cooldownMs: 60_000, timeoutMs: 12_000 }
        );
        const text = cfJson?.result?.response || "";
        const parsed = parseAiJson(text, title, company, description);
        if (parsed) {
          const cvDiff = detectCvChanges(
            parsed.tailoredSummary,
            parsed.tailoredHighlights,
            `${title} ${description}`
          );
          result = {
            ...parsed,
            ...cvDiff,
            provider: "cloudflare-ai",
            latexSource: buildLatexCv({ title, company, location, description }, parsed),
          };
        }
      } catch {
        // Fall through to Groq
      }
    }

    // 2. Fallback to Groq if Cloudflare AI is not configured or failed
    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (!result && groqKey) {
      try {
        const gJson = await withCircuitBreaker(
          "groq_tailor",
          async (signal) => {
            const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
              method: "POST",
              signal,
              headers: {
                Authorization: `Bearer ${groqKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
                temperature: 0.2,
                max_tokens: 550,
                messages: [
                  { role: "system", content: systemPrompt },
                  { role: "user", content: userPrompt },
                ],
              }),
            });
            if (!groqRes.ok) throw new Error(`Groq HTTP ${groqRes.status}`);
            return groqRes.json();
          },
          { failureThreshold: 3, cooldownMs: 60_000, timeoutMs: 10_000 }
        );
        const text = gJson?.choices?.[0]?.message?.content || "";
        const parsed = parseAiJson(text, title, company, description);
        if (parsed) {
          const cvDiff = detectCvChanges(
            parsed.tailoredSummary,
            parsed.tailoredHighlights,
            `${title} ${description}`
          );
          result = {
            ...parsed,
            ...cvDiff,
            provider: "groq",
            latexSource: buildLatexCv({ title, company, location, description }, parsed),
          };
        }
      } catch {
        // Fall through to local ATS engine
      }
    }

    // 3. Deterministic ATS fallback
    if (!result) {
      result = localFallbackTailor(title, company, description);
    }

    // Save tailored package back to Supabase if jobId exists
    const sb = getBattleworldAdminClient();
    if (sb && jobId) {
      await sb
        .from("job_opportunities")
        .update({ ats_score: result.atsScore, tailored_json: result })
        .eq("id", jobId);
    }

    return NextResponse.json({ ok: true, result });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to tailor CV & cover letter." }, { status: 500 });
  }
}
