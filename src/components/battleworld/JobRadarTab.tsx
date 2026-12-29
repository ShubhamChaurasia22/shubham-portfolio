"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  FileDown,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { experiences, projects, skillGroups, achievements } from "@/data/portfolio";

interface JobRow {
  id: string;
  title: string;
  company: string;
  location: string;
  region_tag: "sfcc" | "remote" | "gcc" | "enterprise";
  source: string;
  apply_url: string;
  description: string;
  salary?: string | null;
  posted_at: string;
  ats_score?: number | null;
  tailored_json?: TailoredResult | null;
  status: string;
}

interface TailoredResult {
  baseAtsScore?: number;
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  tailoredSummary: string;
  tailoredHighlights: string[];
  coverLetter: string;
  latexSource?: string;
  cvChanged?: boolean;
  cvChangeReason?: string;
  provider: "cloudflare-ai" | "groq" | "local-ats";
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function boldifyKeywords(htmlEscaped: string, keywords: string[]): string {
  let out = htmlEscaped;
  for (const kw of keywords.slice(0, 12)) {
    const clean = kw.trim();
    if (clean.length < 2) continue;
    const escapedRe = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`\\b(${escapedRe})\\b`, "gi"), "<strong>$1</strong>");
  }
  return out;
}

function downloadTextBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function openCoverLetterPrintWindow(job: JobRow, tailored: TailoredResult) {
  const win = window.open("", "_blank", "width=850,height=1000");
  if (!win) return;

  const paragraphs = tailored.coverLetter
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`)
    .join("");

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Cover Letter — ${escapeHtml(job.title)} (${escapeHtml(job.company)})</title>
  <style>
    @page { margin: 16mm; size: A4 portrait; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111; line-height: 1.55; font-size: 11pt; max-width: 740px; margin: 0 auto; padding: 20px; }
    h1 { margin: 0; font-size: 22pt; font-weight: 800; }
    .contact { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font-size: 9.5pt; border-bottom: 1.5px solid #111; padding: 6px 0 10px; margin-bottom: 18px; }
    .contact a { color: #111; text-decoration: none; }
    .pill { display: block; border: 1.5px solid #111; border-radius: 7px; padding: 4px 12px; font-size: 12pt; font-weight: 700; margin: 0 0 16px; }
    p { margin: 0 0 14px; }
    @media print { .no-print { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="no-print" style="background:#f5f2ed;border:1px solid #111;padding:10px 14px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;">
    <span>Cover Letter for <strong>${escapeHtml(job.title)}</strong> @ ${escapeHtml(job.company)}</span>
    <button onclick="window.print()" style="background:#111;color:#fff;border:none;padding:6px 14px;cursor:pointer;font-weight:bold;">Save as PDF / Print</button>
  </div>
  <h1>${escapeHtml(siteConfig.owner.fullName)}</h1>
  <div class="contact">
    <div>
      <span>${escapeHtml(siteConfig.contact.phone)}</span> &nbsp;|&nbsp;
      <a href="mailto:${escapeHtml(siteConfig.contact.email)}">${escapeHtml(siteConfig.contact.email)}</a>
    </div>
    <div>
      <a href="${escapeHtml(siteConfig.contact.linkedinUrl)}">linkedin.com/in/shubham2201</a> &nbsp;|&nbsp;
      <a href="https://www.imshubham.in">www.imshubham.in</a>
    </div>
  </div>
  <div class="pill">Cover Letter — ${escapeHtml(job.title)} (${escapeHtml(job.company)})</div>
  ${paragraphs}
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
}

function openTailoredCvPrintWindow(job: JobRow, tailored: TailoredResult) {
  const win = window.open("", "_blank", "width=900,height=1050");
  if (!win) return;

  const jdText = `${job.title} ${job.description}`.toLowerCase();
  const kws = tailored.matchedKeywords;

  const expHtml = experiences
    .map((e, idx) => {
      const mergedHighlights =
        idx === 0 && tailored.tailoredHighlights.length > 0
          ? [...tailored.tailoredHighlights.slice(0, 3), ...e.highlights.slice(0, 3)]
          : e.highlights;

      return `
      <div class="block">
        <div class="exp-head">
          <span><strong>${escapeHtml(e.role)} - ${escapeHtml(e.company)}</strong></span>
          <span>(${escapeHtml(e.period)})</span>
        </div>
        <div class="tech"><strong>Tech Stack:</strong> ${escapeHtml(e.stack.join(", "))}</div>
        <ul>${mergedHighlights
          .slice(0, 6)
          .map((h) => `<li>${boldifyKeywords(escapeHtml(h), kws)}</li>`)
          .join("")}</ul>
      </div>`;
    })
    .join("");

  // Prioritize projects that match the JD most closely while keeping real project details
  const rankedProjects = [...projects]
    .sort((a, b) => {
      const score = (p: (typeof projects)[number]) =>
        p.stack.filter((s) => jdText.includes(s.toLowerCase())).length +
        (p.ownership === "personal" ? 2 : 0);
      return score(b) - score(a);
    })
    .slice(0, 6);

  const projHtml = rankedProjects
    .map(
      (p) => `
      <div class="block">
        <div class="exp-head">
          <span><strong>${escapeHtml(p.name)} - ${escapeHtml(p.subtitle)}</strong></span>
          <span><a href="${escapeHtml(p.liveUrl)}">${escapeHtml(
        p.liveUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
      )}</a></span>
        </div>
        <div class="tech"><strong>Tech Stack:</strong> ${escapeHtml(p.stack.join(", "))}</div>
        <ul>${p.highlights
          .slice(0, 4)
          .map((h) => `<li>${boldifyKeywords(escapeHtml(h), kws)}</li>`)
          .join("")}</ul>
      </div>`
    )
    .join("");

  const skillsHtml = skillGroups
    .map(
      (g) =>
        `<p><strong>${escapeHtml(g.category)}:</strong> ${boldifyKeywords(
          escapeHtml(g.items.join(", ")),
          kws
        )}</p>`
    )
    .join("");

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Shubham Chaurasia — Resume (${escapeHtml(job.title)})</title>
  <style>
    @page { margin: 11mm 12mm; size: A4 portrait; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111; line-height: 1.38; font-size: 9.8pt; max-width: 780px; margin: 0 auto; padding: 14px; }
    h1 { margin: 0 0 4px; font-size: 23pt; font-weight: 800; letter-spacing: -0.2px; }
    .contact { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; font-size: 9.2pt; margin-bottom: 10px; }
    .contact a { color: #111; text-decoration: none; }
    .pill { display: block; border: 1.5px solid #111; border-radius: 7px; padding: 3px 10px; font-size: 12pt; font-weight: 700; margin: 10px 0 7px; }
    .exp-head { display: flex; justify-content: space-between; gap: 12px; font-size: 9.8pt; margin-top: 6px; }
    .exp-head a { color: #111; text-decoration: underline; }
    .tech { font-size: 9.3pt; margin: 2px 0 4px; }
    .block { margin-bottom: 8px; }
    p { margin: 3px 0; }
    ul { margin: 3px 0 5px 17px; padding: 0; }
    li { margin-bottom: 2.5px; }
    @media print { .no-print { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="no-print" style="background:#f5f2ed;border:1px solid #111;padding:10px 14px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
    <span>Exact-Format Tailored Resume for <strong>${escapeHtml(job.title)}</strong> @ ${escapeHtml(job.company)} (${tailored.atsScore}% ATS)</span>
    <button onclick="window.print()" style="background:#111;color:#fff;border:none;padding:6px 14px;cursor:pointer;font-weight:bold;">Save as PDF / Print</button>
  </div>

  <h1>${escapeHtml(siteConfig.owner.fullName)}</h1>
  <div class="contact">
    <div>
      <div>&#128241; ${escapeHtml(siteConfig.contact.phone)}</div>
      <div>&#9993; <a href="mailto:${escapeHtml(siteConfig.contact.email)}">${escapeHtml(siteConfig.contact.email)}</a></div>
    </div>
    <div style="text-align:right;">
      <div><a href="${escapeHtml(siteConfig.contact.linkedinUrl)}">linkedin.com/in/shubham2201</a></div>
      <div><a href="${escapeHtml(siteConfig.contact.githubUrl)}">github.com/shubhamchaurasia22</a> &middot; <a href="https://www.imshubham.in">www.imshubham.in</a></div>
    </div>
  </div>

  <div class="pill">Profile Summary</div>
  <p>${boldifyKeywords(escapeHtml(tailored.tailoredSummary), kws)}</p>

  <div class="pill">Professional Experience</div>
  ${expHtml}

  <div class="pill">Projects</div>
  ${projHtml}

  <div class="pill">Technical Skills &amp; Achievements</div>
  ${skillsHtml}
  <p><strong>Awards &amp; Certifications:</strong> ${escapeHtml(
    achievements.map((a) => `${a.title} (${a.org}, ${a.period})`).join(" | ")
  )}</p>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
}

export function JobRadarTab({
  getAuthHeaders,
}: {
  getAuthHeaders: () => Promise<Record<string, string>>;
}) {
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [regionFilter, setRegionFilter] = useState<
    "all" | "sfcc" | "remote" | "gcc" | "enterprise" | "applied"
  >("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [selectedJob, setSelectedJob] = useState<JobRow | null>(null);
  const [tailoringId, setTailoringId] = useState<string | null>(null);
  const [compilingPdf, setCompilingPdf] = useState(false);
  const [tailored, setTailored] = useState<TailoredResult | null>(null);
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [copiedTex, setCopiedTex] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [compiledPdfCache, setCompiledPdfCache] = useState<
    Record<string, { tex: string; blob: Blob }>
  >({});
  const [visitedJobs, setVisitedJobs] = useState<Record<string, boolean>>({});
  const [appliedDates, setAppliedDates] = useState<Record<string, string>>({});
  const [pendingConfirmJob, setPendingConfirmJob] = useState<JobRow | null>(null);
  const [returnedPromptJob, setReturnedPromptJob] = useState<JobRow | null>(null);

  useEffect(() => {
    try {
      const v = localStorage.getItem("bw_visited_jobs");
      if (v) setVisitedJobs(JSON.parse(v));
      const a = localStorage.getItem("bw_applied_jobs");
      if (a) setAppliedDates(JSON.parse(a));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState === "visible" && pendingConfirmJob) {
        setReturnedPromptJob(pendingConfirmJob);
        setPendingConfirmJob(null);
      }
    };
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.removeEventListener("focus", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [pendingConfirmJob]);

  const handleApplyLinkClick = (job: JobRow) => {
    if (job.status === "applied") return;
    setVisitedJobs((prev) => {
      const next = { ...prev, [job.id]: true };
      try {
        localStorage.setItem("bw_visited_jobs", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setPendingConfirmJob(job);
  };

  const handleUpdateJobStatus = async (job: JobRow, nextStatus: "applied" | "saved") => {
    const nowLabel = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });

    setJobs((prev) =>
      prev.map((item) => (item.id === job.id ? { ...item, status: nextStatus } : item))
    );
    if (selectedJob?.id === job.id) {
      setSelectedJob((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
    if (returnedPromptJob?.id === job.id) {
      setReturnedPromptJob(null);
    }

    setAppliedDates((prev) => {
      const next = { ...prev };
      if (nextStatus === "applied") next[job.id] = nowLabel;
      else delete next[job.id];
      try {
        localStorage.setItem("bw_applied_jobs", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    try {
      const headers = await getAuthHeaders();
      await fetch("/api/battleworld/jobs", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_status",
          id: job.id,
          status: nextStatus,
          job,
        }),
      });
    } catch {
      // local state + localStorage already updated
    }
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCompileLatexPdf = async (
    job: JobRow,
    pkg: TailoredResult,
    forceRecompile = false
  ) => {
    if (!pkg.latexSource) {
      setErrorMsg("LaTeX source missing — click Regenerate to build the 2-page LaTeX CV.");
      return;
    }
    const filename = `Shubham_Chaurasia_${job.company.replace(/[^a-zA-Z0-9]+/g, "_")}`;
    const cached = compiledPdfCache[job.id];
    if (!forceRecompile && cached && cached.tex === pkg.latexSource) {
      triggerBlobDownload(cached.blob, filename);
      return;
    }
    setCompilingPdf(true);
    setErrorMsg(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/battleworld/compile-cv", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ tex: pkg.latexSource, filename }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setErrorMsg(
          err?.error ||
            "LaTeX PDF compiler is temporarily busy. Use .TEX or Copy LaTeX to compile in Overleaf without changing layout."
        );
        return;
      }
      const blob = await res.blob();
      setCompiledPdfCache((prev) => ({
        ...prev,
        [job.id]: { tex: pkg.latexSource || "", blob },
      }));
      triggerBlobDownload(blob, filename);
    } catch {
      setErrorMsg(
        "LaTeX compiler unreachable right now. Use .TEX or Copy LaTeX to compile in Overleaf."
      );
    } finally {
      setCompilingPdf(false);
    }
  };

  const loadJobs = async (scan = false) => {
    setErrorMsg(null);
    if (scan) setScanning(true);
    else setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/battleworld/jobs${scan ? "?scan=1" : ""}`, { headers });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.jobs)) {
        let localApplied: Record<string, string> = {};
        let localTailored: Record<string, TailoredResult> = {};
        try {
          const raw = localStorage.getItem("bw_applied_jobs");
          if (raw) localApplied = JSON.parse(raw);
          const rawT = localStorage.getItem("bw_tailored_jobs");
          if (rawT) localTailored = JSON.parse(rawT);
        } catch {
          // ignore
        }
        setJobs(
          data.jobs.map((j: JobRow) => ({
            ...j,
            status: j.status === "applied" || !localApplied[j.id] ? j.status : "applied",
            tailored_json:
              j.tailored_json?.latexSource && typeof j.tailored_json?.baseAtsScore === "number"
                ? j.tailored_json
                : localTailored[j.id] || j.tailored_json,
          }))
        );
      } else {
        setErrorMsg(data?.error || "Failed to load jobs.");
      }
    } catch {
      setErrorMsg("Network error loading jobs.");
    } finally {
      setLoading(false);
      setScanning(false);
    }
  };

  useEffect(() => {
    loadJobs(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const appliedCount = useMemo(
    () => jobs.filter((j) => j.status === "applied").length,
    [jobs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (regionFilter === "applied") {
        if (j.status !== "applied") return false;
      } else if (regionFilter !== "all" && j.region_tag !== regionFilter) {
        return false;
      }
      if (q) {
        return (
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [jobs, regionFilter, query]);

  useEffect(() => {
    setPage(1);
  }, [regionFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pagedJobs = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  );

  const handleTailor = async (job: JobRow, forceRefresh = false) => {
    setSelectedJob(job);
    if (
      !forceRefresh &&
      job.tailored_json?.coverLetter &&
      job.tailored_json?.latexSource &&
      typeof job.tailored_json?.baseAtsScore === "number"
    ) {
      setTailored(job.tailored_json);
      return;
    }
    setTailored(null);
    setTailoringId(job.id);
    setErrorMsg(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/battleworld/tailor", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job.id,
          title: job.title,
          company: job.company,
          location: job.location,
          applyUrl: job.apply_url,
          description: job.description,
        }),
      });
      const data = await res.json();
      if (data?.ok && data?.result) {
        const resPkg = data.result as TailoredResult;
        setTailored(resPkg);
        setJobs((prev) =>
          prev.map((item) =>
            item.id === job.id
              ? { ...item, ats_score: resPkg.atsScore, tailored_json: resPkg }
              : item
          )
        );
        try {
          const rawT = localStorage.getItem("bw_tailored_jobs");
          const map = rawT ? JSON.parse(rawT) : {};
          map[job.id] = resPkg;
          localStorage.setItem("bw_tailored_jobs", JSON.stringify(map));
        } catch {
          // ignore storage quota errors
        }
      } else {
        setErrorMsg(data?.error || "Could not tailor CV.");
      }
    } catch {
      setErrorMsg("Failed to reach AI tailoring engine.");
    } finally {
      setTailoringId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="border border-ink-primary bg-paper-alt p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-pin text-accent-press inline-flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5" /> GLOBAL JOB RADAR · SFCC · REMOTE · GCC
          </p>
          <p className="text-xs text-ink-muted mt-1">
            Scans Remotive, Arbeitnow, RemoteOK, Enterprise Greenhouse boards &amp; daily JobSpy scraper. Tailors CV &amp; Cover Letter via Cloudflare AI / Groq.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadJobs(true)}
          disabled={scanning}
          className="inline-flex items-center gap-2 bg-ink-primary text-paper-base px-4 py-2.5 text-pin hover:bg-accent-press transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${scanning ? "animate-spin" : ""}`} />
          {scanning ? "Scanning Global Boards..." : "Scan Global Jobs Now"}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", `ALL (${jobs.length})`],
              ["sfcc", "SFCC / COMMERCE"],
              ["remote", "REMOTE WORLDWIDE"],
              ["gcc", "INDIA / GCC"],
              ["enterprise", "ENTERPRISE"],
              ["applied", `APPLIED (${appliedCount})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRegionFilter(id)}
              className={`border border-ink-primary px-3 py-1.5 text-pin cursor-pointer transition-colors ${
                regionFilter === id
                  ? "bg-ink-primary text-paper-base"
                  : "bg-paper-alt text-ink-primary hover:bg-paper-deep"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter title, company, city..."
            className="w-full bg-paper-base border border-ink-primary pl-8 pr-3 py-1.5 text-xs text-ink-primary outline-none"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="border border-accent-press bg-paper-alt p-3 text-xs text-accent-press">
          {errorMsg}
        </div>
      )}

      {returnedPromptJob && returnedPromptJob.status !== "applied" && (
        <div className="border-2 border-ink-primary bg-paper-base p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-pin text-accent-press">APPLICATION CHECK</p>
            <p className="text-xs text-ink-primary mt-0.5">
              Back from <strong>{returnedPromptJob.company}</strong> ({returnedPromptJob.title}) —
              did you submit your application?
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleUpdateJobStatus(returnedPromptJob, "applied")}
              className="inline-flex items-center gap-1.5 bg-ink-primary text-paper-base px-3 py-1.5 text-pin hover:bg-accent-press cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" /> Yes, Mark Applied
            </button>
            <button
              type="button"
              onClick={() => setReturnedPromptJob(null)}
              className="border border-ink-primary px-3 py-1.5 text-pin text-ink-primary hover:bg-paper-deep cursor-pointer"
            >
              Not Yet
            </button>
          </div>
        </div>
      )}

      {/* Split Layout: Job List + Tailored CV/Cover Letter Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-3 max-h-[760px] overflow-y-auto pr-1">
          {loading && jobs.length === 0 ? (
            <div className="border border-ink-primary bg-paper-alt p-6 text-xs text-ink-muted">
              Loading global openings...
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-ink-primary bg-paper-alt p-6 text-xs text-ink-muted">
              No jobs match this filter. Click &ldquo;Scan Global Jobs Now&rdquo; to fetch fresh openings.
            </div>
          ) : (
            <>
              {pagedJobs.map((job) => {
                const active = selectedJob?.id === job.id;
                return (
                  <article
                    key={job.id}
                    className={`border border-ink-primary p-4 space-y-3 transition-colors ${
                      active ? "bg-paper-base border-2" : "bg-paper-alt"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono uppercase text-accent-press">
                            {job.region_tag.toUpperCase()} · {job.source}
                          </span>
                          {job.status === "applied" ? (
                            <span className="bg-ink-primary text-paper-base px-1.5 py-0.5 text-[9px] font-mono uppercase">
                              ✓ APPLIED{appliedDates[job.id] ? ` · ${appliedDates[job.id]}` : ""}
                            </span>
                          ) : visitedJobs[job.id] ? (
                            <span className="border border-accent-press text-accent-press px-1.5 py-0.5 text-[9px] font-mono uppercase">
                              VISITED · DID YOU APPLY?
                            </span>
                          ) : null}
                        </div>
                        <h3 className="font-editorial font-bold text-lg leading-snug text-ink-black">
                          {job.title}
                        </h3>
                        <p className="text-xs text-ink-muted">
                          {job.company} · {job.location}
                        </p>
                      </div>
                      <span className="shrink-0 border border-ink-primary bg-ink-primary text-paper-base px-2.5 py-1 text-[10px] font-mono uppercase">
                        {job.ats_score ?? 70}% ATS
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-ink-primary/20">
                      <button
                        type="button"
                        onClick={() => handleTailor(job)}
                        disabled={tailoringId === job.id}
                        className="inline-flex items-center gap-1.5 bg-accent-press text-paper-base px-3 py-1.5 text-pin hover:bg-ink-primary transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {tailoringId === job.id ? "Tailoring..." : "Tailor CV & Cover Letter"}
                      </button>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateJobStatus(
                              job,
                              job.status === "applied" ? "saved" : "applied"
                            )
                          }
                          className={`inline-flex items-center gap-1 border border-ink-primary px-2.5 py-1.5 text-[10px] font-mono uppercase transition-colors cursor-pointer ${
                            job.status === "applied"
                              ? "bg-ink-primary text-paper-base hover:bg-accent-press"
                              : "bg-paper-base text-ink-primary hover:bg-paper-deep"
                          }`}
                          title={
                            job.status === "applied"
                              ? "Click to unmark Applied"
                              : "Mark as Applied"
                          }
                        >
                          <Check className="h-3 w-3" />
                          {job.status === "applied" ? "Applied" : "Mark Applied"}
                        </button>
                        <a
                          href={job.apply_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => handleApplyLinkClick(job)}
                          className="inline-flex items-center gap-1 border border-ink-primary px-3 py-1.5 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors"
                        >
                          Apply Now <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}

              {totalPages > 1 && (
                <div className="flex items-center justify-between border border-ink-primary bg-paper-alt px-3 py-2 text-pin">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="border border-ink-primary px-3 py-1 disabled:opacity-40 hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                  >
                    Prev
                  </button>
                  <span className="text-ink-muted">
                    PAGE {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="border border-ink-primary px-3 py-1 disabled:opacity-40 hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: Tailored ATS CV & Cover Letter Panel */}
        <div className="lg:col-span-6">
          {!selectedJob ? (
            <div className="border border-dashed border-ink-primary/50 bg-paper-alt p-8 text-center text-xs text-ink-muted">
              Select any job on the left and click <strong>Tailor CV &amp; Cover Letter</strong> to
              check ATS score, generate a custom cover letter, and export a role-specific ATS PDF.
            </div>
          ) : tailoringId === selectedJob.id ? (
            <div className="border border-ink-primary bg-paper-alt p-8 text-center space-y-2">
              <p className="text-pin text-accent-press">RUNNING CLOUDFLARE AI / GROQ ATS ENGINE...</p>
              <p className="text-xs text-ink-muted">
                Tailoring summary, highlights, and cover letter for {selectedJob.title} at{" "}
                {selectedJob.company}.
              </p>
            </div>
          ) : tailored ? (
            <div className="border-2 border-ink-primary bg-paper-alt p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-primary/25 pb-4">
                <div>
                  <p className="text-pin text-accent-press">
                    PROVIDER: {tailored.provider.toUpperCase()}
                  </p>
                  <h3 className="font-display text-3xl uppercase text-ink-black mt-0.5">
                    {tailored.baseAtsScore ? (
                      <>
                        {tailored.baseAtsScore}% → {tailored.atsScore}% ATS
                      </>
                    ) : (
                      <>{tailored.atsScore}% ATS Match</>
                    )}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {selectedJob.title} · {selectedJob.company}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={compilingPdf}
                    onClick={() => handleCompileLatexPdf(selectedJob, tailored, false)}
                    className="inline-flex items-center gap-1.5 bg-ink-primary text-paper-base px-4 py-2 text-pin hover:bg-accent-press transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    {compilingPdf
                      ? "Compiling LaTeX PDF..."
                      : compiledPdfCache[selectedJob.id]?.tex === tailored.latexSource
                      ? "Download Cached PDF"
                      : tailored.cvChanged === false
                      ? "Download PDF (Same as Default)"
                      : "Download LaTeX PDF"}
                  </button>
                  {compiledPdfCache[selectedJob.id]?.tex === tailored.latexSource && (
                    <button
                      type="button"
                      disabled={compilingPdf}
                      onClick={() => handleCompileLatexPdf(selectedJob, tailored, true)}
                      className="inline-flex items-center gap-1 border border-ink-primary px-3 py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base cursor-pointer disabled:opacity-60"
                      title="Re-compile PDF from LaTeX"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Re-compile PDF
                    </button>
                  )}
                  {tailored.latexSource && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextBlob(
                            `Shubham_Chaurasia_${selectedJob.company.replace(/\W+/g, "_")}.tex`,
                            tailored.latexSource || "",
                            "application/x-tex;charset=utf-8"
                          )
                        }
                        className="border border-ink-primary px-3 py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                      >
                        .TEX
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(tailored.latexSource || "");
                          setCopiedTex(true);
                          setTimeout(() => setCopiedTex(false), 1800);
                        }}
                        className="border border-ink-primary px-3 py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                      >
                        {copiedTex ? "Copied TeX" : "Copy LaTeX"}
                      </button>
                    </>
                  )}
                  <a
                    href={selectedJob.apply_url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => handleApplyLinkClick(selectedJob)}
                    className="inline-flex items-center gap-1.5 border border-ink-primary px-3 py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base"
                  >
                    Apply URL <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* CV Change Status Notice */}
              <div
                className={`border px-3 py-2 text-xs ${
                  tailored.cvChanged === false
                    ? "border-accent-press bg-paper-base text-accent-press"
                    : "border-ink-primary/40 bg-paper-base text-ink-primary"
                }`}
              >
                {tailored.cvChanged === false ? (
                  <span>
                    <strong>CV UNCHANGED:</strong>{" "}
                    {tailored.cvChangeReason ||
                      "Same as your default Resume PDF — no need to re-download."}
                  </span>
                ) : (
                  <span>
                    <strong>CV TAILORED (Layout Unchanged):</strong>{" "}
                    {tailored.cvChangeReason ||
                      "Profile Summary & lead highlight updated for this JD."}
                  </span>
                )}
              </div>

              {/* Matched / Missing Keywords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="border border-ink-primary/40 bg-paper-base p-3 space-y-1.5">
                  <p className="text-[10px] font-mono uppercase text-ink-primary font-semibold">
                    Matched ATS Keywords
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {tailored.matchedKeywords.map((k) => (
                      <span
                        key={k}
                        className="border border-ink-primary px-1.5 py-0.5 text-[10px] font-mono"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="border border-ink-primary/40 bg-paper-base p-3 space-y-1.5">
                  <p className="text-[10px] font-mono uppercase text-accent-press font-semibold">
                    Gaps / Watchlist
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {tailored.missingKeywords.length > 0 ? (
                      tailored.missingKeywords.map((k) => (
                        <span
                          key={k}
                          className="border border-accent-press/60 px-1.5 py-0.5 text-[10px] font-mono text-accent-press"
                        >
                          {k}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-ink-muted">No major keyword gaps.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Tailored Summary & Highlights */}
              <div className="space-y-2">
                <p className="text-pin text-ink-primary">TAILORED CV SUMMARY</p>
                <p className="text-xs bg-paper-base border border-ink-primary/40 p-3 leading-relaxed">
                  {tailored.tailoredSummary}
                </p>
              </div>

              {/* Cover Letter (Text + .txt + .md + .doc + .pdf) */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-pin text-ink-primary">TAILORED COVER LETTER</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleTailor(selectedJob, true)}
                      disabled={tailoringId === selectedJob.id}
                      className="inline-flex items-center gap-1 border border-ink-primary px-2 py-1 text-[10px] font-mono uppercase hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                      title="Regenerate fresh cover letter & ATS check"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Regenerate
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(tailored.coverLetter);
                        setCopiedLetter(true);
                        setTimeout(() => setCopiedLetter(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 border border-ink-primary px-2 py-1 text-[10px] font-mono uppercase hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                    >
                      {copiedLetter ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copiedLetter ? "Copied" : "Copy Text"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextBlob(
                          `cover-letter-${selectedJob.company.toLowerCase().replace(/\W+/g, "-")}.txt`,
                          tailored.coverLetter,
                          "text/plain;charset=utf-8"
                        )
                      }
                      className="border border-ink-primary px-2 py-1 text-[10px] font-mono uppercase hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                    >
                      .TXT
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextBlob(
                          `cover-letter-${selectedJob.company.toLowerCase().replace(/\W+/g, "-")}.md`,
                          `# Cover Letter — ${selectedJob.title} (${selectedJob.company})\n\n${tailored.coverLetter}\n`,
                          "text/markdown;charset=utf-8"
                        )
                      }
                      className="border border-ink-primary px-2 py-1 text-[10px] font-mono uppercase hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                    >
                      .MD
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextBlob(
                          `cover-letter-${selectedJob.company.toLowerCase().replace(/\W+/g, "-")}.doc`,
                          `<html><head><meta charset="utf-8"/></head><body style="font-family:Arial,sans-serif;line-height:1.5;"><h2>${escapeHtml(
                            siteConfig.owner.fullName
                          )}</h2><p>${escapeHtml(siteConfig.contact.email)} | ${escapeHtml(
                            siteConfig.contact.phone
                          )}</p><hr/>${tailored.coverLetter
                            .split(/\n{2,}/)
                            .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`)
                            .join("")}</body></html>`,
                          "application/msword"
                        )
                      }
                      className="border border-ink-primary px-2 py-1 text-[10px] font-mono uppercase hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                    >
                      .DOC
                    </button>
                    <button
                      type="button"
                      onClick={() => openCoverLetterPrintWindow(selectedJob, tailored)}
                      className="border border-ink-primary bg-ink-primary text-paper-base px-2 py-1 text-[10px] font-mono uppercase hover:bg-accent-press cursor-pointer"
                    >
                      .PDF
                    </button>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs bg-paper-base border border-ink-primary/40 p-4 leading-relaxed">
                  {tailored.coverLetter}
                </pre>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
