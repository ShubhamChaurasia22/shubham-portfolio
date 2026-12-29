import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { experiences, projects, skillGroups, achievements } from "@/data/portfolio";
import { checkRateLimit } from "@/lib/rate-limit";
import { withCircuitBreaker } from "@/lib/circuit-breaker";

function buildResumeContext(): string {
  const projText = projects
    .map(
      (p) =>
        `- ${p.name} (${p.ownership}, ${p.clientOrOrg}, ${p.period}): ${p.summary} Features: ${(
          p.features ?? []
        ).join(", ")}. Stack: ${p.stack.join(", ")}.`
    )
    .join("\n");

  const expText = experiences
    .map(
      (e) =>
        `- ${e.role} at ${e.company} (${e.period}): ${e.summary} Highlights: ${e.highlights.join(
          " | "
        )}`
    )
    .join("\n");

  const skillsText = skillGroups.map((g) => `- ${g.category}: ${g.items.join(", ")}`).join("\n");
  const achText = achievements.map((a) => `- ${a.title} (${a.org}, ${a.period})`).join("\n");

  return `
Owner: ${siteConfig.owner.fullName}
Role: ${siteConfig.owner.role}
Bio: ${siteConfig.owner.bioShort}
Email: ${siteConfig.contact.email} | Phone: ${siteConfig.contact.phone}
LinkedIn: ${siteConfig.contact.linkedinUrl}

EXPERIENCE:
${expText}

PROJECTS:
${projText}

SKILLS:
${skillsText}

ACHIEVEMENTS:
${achText}
`.trim();
}

function localAnswer(question: string): string {
  const q = question.toLowerCase();
  if (q.includes("popsocket")) {
    return "At PopSockets (Sept 2025 to Present), Shubham built and improved Filter Flyout, Search Flyout, Bundle Journey, Build Your Kit, Product Set, Pre-Purchase and Post-Purchase Upsells, Product Recommendations, CYO (Create Your Own), Weglot multi-language setup, Page Designer components, and Core Web Vitals (LCP, CLS).";
  }
  if (q.includes("picszn")) {
    return "PicSzn (www.picszn.com) is Shubham's flagship AI-powered prompt discovery platform with 4K+ active users. Built on Next.js 15, React 19, TypeScript, Supabase, PostgreSQL, and Cloudinary with SSR/ISR, a zero-redeploy admin CMS, GA4 + Google Search Console dashboards, Gemini AI insights, and SEO/AEO/GEO automation.";
  }
  if (q.includes("octo")) {
    return "Octo (octo-pink-mu.vercel.app) is a scheduling and Core HR app pairing Java REST APIs with Next.js 15, React 19, TanStack Query, Radix UI, Framer Motion, React Hook Form, and Zod. Features include booking timelines, interview workflows, public scheduling links, and live license capacity charts.";
  }
  if (q.includes("skill") || q.includes("stack") || q.includes("ai") || q.includes("pwa")) {
    return "Core stack: SFCC / SFRA / PWA Kit / ISML / Page Designer / OCAPI / SCAPI, React.js / Next.js 15 / TypeScript / Tailwind CSS / Framer Motion, Node.js / PostgreSQL / Supabase / REST APIs, GA4 / GSC / GTM / Clarity / SEO-AEO-GEO, plus AI tools & agents (Claude, Codex, Gemini AI, Copilot, Cursor, Antigravity, NotebookLM, Stitch, n8n).";
  }
  if (q.includes("contact") || q.includes("email") || q.includes("hire") || q.includes("call")) {
    return `You can reach Shubham directly at ${siteConfig.contact.email} or ${siteConfig.contact.phone}, connect on LinkedIn (${siteConfig.contact.linkedinUrl}), or send a message on the /contact page.`;
  }
  return "Shubham Chaurasia is a Full-Stack SFCC Developer (5+ years) and Founder of PicSzn (4K+ active users). He has worked at PopSockets, HCL Tech (Stanley Black & Decker, Richemont), and Merkle (Build-A-Bear, Wacky Willy, Fairliar, Gfore & Peter Millar). Ask specifically about PopSockets, PicSzn, Octo, SFCC/PWA Kit, AI tools, or contact info!";
}

export async function POST(req: Request) {
  try {
    const rl = await checkRateLimit(req, {
      keyPrefix: "ask",
      limit: 12,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: `Rate limit reached. Try again in ${rl.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const question = String(body?.question ?? "").trim().slice(0, 500);
    if (!question) {
      return NextResponse.json({ ok: false, error: "Please enter a question." }, { status: 400 });
    }

    const groqKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";

    if (!groqKey) {
      return NextResponse.json({
        ok: true,
        source: "local-archive",
        answer: localAnswer(question),
      });
    }

    const res = await withCircuitBreaker(
      "groq_ask",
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
            max_tokens: 400,
            messages: [
              {
                role: "system",
                content: `You are the concise, factual portfolio assistant for Shubham Chaurasia. Answer ONLY using the resume context below in 2-4 crisp sentences. Do not invent facts.\n\n${buildResumeContext()}`,
              },
              { role: "user", content: question },
            ],
          }),
        }).then((r) => {
          if (!r.ok) throw new Error(`Groq HTTP ${r.status}`);
          return r;
        }),
      { failureThreshold: 3, cooldownMs: 60_000, timeoutMs: 8_000 }
    );

    if (!res.ok) {
      return NextResponse.json({
        ok: true,
        source: "local-archive",
        answer: localAnswer(question),
      });
    }

    const data = await res.json();
    const answer = data?.choices?.[0]?.message?.content?.trim() || localAnswer(question);
    return NextResponse.json({ ok: true, source: "groq", answer });
  } catch {
    return NextResponse.json({
      ok: true,
      source: "local-archive",
      answer: localAnswer(""),
    });
  }
}
