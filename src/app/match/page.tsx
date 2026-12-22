"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Sparkles, CheckCircle2, Calendar, Copy, Check, ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { SiteFooter } from "@/components/ui/SiteFooter";

interface MatchResult {
  score: number;
  verdict: string;
  matchedSkills: string[];
  relevantProjects: { name: string; why: string }[];
  tailoredPitch: string;
  honestGaps: string[];
  source: "groq" | "local";
}

const SAMPLE_JD = `We are hiring a Senior SFCC / Frontend Engineer with 4+ years experience in Salesforce Commerce Cloud (SFRA), React.js, Next.js, TypeScript, Page Designer, OCAPI/SCAPI, and Core Web Vitals optimization (LCP, CLS). Bonus: multi-language localization, upsells, and AI developer tooling.`;

export default function MatchPage() {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [copied, setCopied] = useState(false);

  const cal15 =
    process.env.NEXT_PUBLIC_CAL_15_URL ||
    process.env.NEXT_PUBLIC_CAL_URL ||
    "https://cal.com/shubham2201/15min";

  const analyze = async (text: string) => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/job-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription: text }),
      });
      const data = await res.json();
      if (!data?.ok || !data?.result) {
        setError(data?.error || "Could not analyze right now.");
      } else {
        const matchData = data.result as MatchResult;
        setResult(matchData);
        trackEvent("jd_match_submit", {
          match_score: matchData.score,
          verdict: matchData.verdict,
        });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    analyze(jd);
  };

  const copyPitch = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.tailoredPitch);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <main className="min-h-screen bg-paper-base pt-8">
      <section className="mx-auto max-w-5xl px-4 sm:px-8 pb-24 space-y-10">
        <header className="space-y-3 border-b-2 border-ink-primary pb-8">
          <p className="text-pin text-accent-press inline-flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5" /> RECRUITER TOOL / GROQ AI
          </p>
          <h1 className="font-display text-5xl sm:text-7xl uppercase leading-none text-ink-black">
            Job-Match Analyzer
          </h1>
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl leading-relaxed">
            Paste a Job Description below. My AI compares it honestly against my real work
            history (zero made-up skills) and gives you a match score, relevant projects,
            and a ready-to-share summary.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="border-2 border-ink-primary bg-paper-alt p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="jd-input" className="text-pin text-ink-primary">
              PASTE JOB DESCRIPTION
            </label>
            <button
              type="button"
              onClick={() => {
                setJd(SAMPLE_JD);
                analyze(SAMPLE_JD);
              }}
              className="text-[10px] font-mono uppercase underline text-accent-press hover:text-ink-black cursor-pointer"
            >
              Try Sample Senior SFCC JD
            </button>
          </div>

          <textarea
            id="jd-input"
            required
            rows={7}
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste role responsibilities, required skills, and tech stack here..."
            className="w-full bg-paper-base border border-ink-primary p-4 text-sm text-ink-primary outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-mono text-ink-muted">
              {jd.length} / 5000 chars
            </span>
            <button
              type="submit"
              disabled={loading || jd.trim().length < 20}
              className="inline-flex items-center gap-2 bg-ink-primary text-paper-base px-6 py-2.5 text-pin hover:bg-accent-press transition-colors cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loading ? "Analyzing Fit..." : "Analyze Match"}
            </button>
          </div>

          {error && <p className="text-xs font-mono text-accent-press">{error}</p>}
        </form>

        {result && (
          <div className="border-2 border-ink-primary bg-paper-alt divide-y divide-ink-primary">
            {/* Score Banner */}
            <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 bg-paper-base">
              <div>
                <p className="text-pin text-ink-muted">
                  EVALUATION RESULT ({result.source === "groq" ? "GROQ AI" : "ARCHIVE MATCH"})
                </p>
                <h2 className="font-display text-4xl sm:text-5xl uppercase text-ink-black mt-1">
                  {result.verdict}
                </h2>
              </div>
              <div className="border-2 border-ink-primary bg-ink-primary text-paper-base px-6 py-3 text-center">
                <p className="font-display text-5xl leading-none">{result.score}%</p>
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] mt-1 opacity-80">
                  Match Score
                </p>
              </div>
            </div>

            {/* Matched Skills */}
            <div className="p-6 space-y-3">
              <p className="text-pin text-accent-press">MATCHED SKILLS &amp; TOOLS</p>
              <div className="flex flex-wrap gap-2">
                {result.matchedSkills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 text-xs font-mono border border-ink-primary bg-paper-base px-3 py-1"
                  >
                    <CheckCircle2 className="h-3 w-3 text-accent-press" />
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Relevant Projects */}
            <div className="p-6 space-y-4">
              <p className="text-pin text-ink-primary">MOST RELEVANT CASE STUDIES</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.relevantProjects.map((proj) => (
                  <div key={proj.name} className="border border-ink-primary bg-paper-base p-4 space-y-1">
                    <p className="font-editorial font-bold text-xl">{proj.name}</p>
                    <p className="text-xs text-ink-muted leading-relaxed">{proj.why}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tailored Pitch */}
            <div className="p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-pin text-ink-primary">READY-TO-SHARE PITCH</p>
                <button
                  type="button"
                  onClick={copyPitch}
                  className="inline-flex items-center gap-1 border border-ink-primary px-3 py-1 text-[10px] font-mono uppercase hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied!" : "Copy Pitch"}
                </button>
              </div>
              <p className="font-editorial text-lg leading-relaxed text-ink-primary">
                {result.tailoredPitch}
              </p>
            </div>

            {/* Honest Gaps + CTA */}
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-paper-base">
              <div className="space-y-1.5">
                <p className="text-pin text-ink-muted">HONEST NOTES</p>
                {result.honestGaps.map((g) => (
                  <p key={g} className="text-xs text-ink-muted">
                    • {g}
                  </p>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <a
                  href={cal15}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-accent-press text-paper-base px-5 py-2.5 text-pin hover:bg-ink-primary transition-colors"
                >
                  <Calendar className="h-3.5 w-3.5" /> Book 15-Min Call
                </a>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1.5 border border-ink-primary px-4 py-2.5 text-pin hover:bg-ink-primary hover:text-paper-base transition-colors"
                >
                  See Work <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
