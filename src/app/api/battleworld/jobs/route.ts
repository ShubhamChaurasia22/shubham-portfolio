import { NextResponse } from "next/server";
import {
  getBattleworldAdminClient,
  isBattleworldAuthorized,
} from "@/lib/battleworld-auth";
import { getCachedOrFetch } from "@/lib/cache";

export interface JobOpportunity {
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
  tailored_json?: Record<string, unknown> | null;
  status: "new" | "saved" | "applied" | "archived";
}

const ROLE_MATCH_RE =
  /sfcc|salesforce commerce|sfra|pwa kit|demandware|frontend|front-end|front end|react|next\.js|nextjs|typescript|ui engineer|web engineer|e-commerce|ecommerce|full.?stack/i;

const GCC_LOCATION_RE =
  /india|bengaluru|bangalore|hyderabad|pune|gurgaon|gurugram|noida|mumbai|chennai|delhi|dubai|uae|abu dhabi|riyadh|saudi|singapore|gcc|apac/i;

const SFCC_RE = /sfcc|salesforce commerce|sfra|pwa kit|demandware|e-commerce|ecommerce|storefront/i;

const SHUBHAM_KEYWORDS = [
  "sfcc",
  "salesforce commerce",
  "sfra",
  "pwa kit",
  "react",
  "next.js",
  "nextjs",
  "typescript",
  "javascript",
  "tailwind",
  "node.js",
  "postgresql",
  "supabase",
  "core web vitals",
  "seo",
  "ocapi",
  "scapi",
  "rest",
  "graphql",
  "accessibility",
  "wcag",
  "figma",
  "e-commerce",
  "ecommerce",
  "ai",
];

function computeQuickAtsScore(title: string, desc: string): number {
  const text = `${title} ${desc}`.toLowerCase();
  let hits = 0;
  for (const kw of SHUBHAM_KEYWORDS) {
    if (text.includes(kw)) hits++;
  }
  const titleBonus = SFCC_RE.test(title) ? 20 : /frontend|react|next|ui/i.test(title) ? 12 : 0;
  return Math.min(97, Math.max(48, 42 + hits * 5 + titleBonus));
}

function classifyRegion(title: string, desc: string, location: string): JobOpportunity["region_tag"] {
  if (SFCC_RE.test(`${title} ${desc}`)) return "sfcc";
  if (GCC_LOCATION_RE.test(location)) return "gcc";
  if (/remote|worldwide|anywhere|global/i.test(location)) return "remote";
  return "enterprise";
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 3200);
}

async function fetchJsonWithTimeout(url: string, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "BattleworldJobRadar/1.0" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function scanLiveGlobalJobs(): Promise<JobOpportunity[]> {
  const results: JobOpportunity[] = [];
  const ghBoards = ["cloudflare", "stripe", "figma", "datadog", "gitlab"];

  const [remotive, arbeitnow, remoteOk, ...ghResults] = await Promise.all([
    fetchJsonWithTimeout("https://remotive.com/api/remote-jobs?category=software-dev&limit=60"),
    fetchJsonWithTimeout("https://www.arbeitnow.com/api/job-board-api"),
    fetchJsonWithTimeout("https://remoteok.com/api"),
    ...ghBoards.map((org) =>
      fetchJsonWithTimeout(`https://boards-api.greenhouse.io/v1/boards/${org}/jobs?content=true`)
    ),
  ]);

  // 1. Remotive (Global Remote)
  if (Array.isArray(remotive?.jobs)) {
    for (const j of remotive.jobs) {
      const title = String(j.title || "");
      const desc = stripHtml(String(j.description || ""));
      if (!ROLE_MATCH_RE.test(`${title} ${desc.slice(0, 300)}`)) continue;
      const loc = String(j.candidate_required_location || "Worldwide Remote");
      results.push({
        id: `remotive_${j.id}`,
        title,
        company: String(j.company_name || "Remote Org"),
        location: loc,
        region_tag: classifyRegion(title, desc, loc),
        source: "Remotive",
        apply_url: String(j.url || ""),
        description: desc,
        salary: j.salary ? String(j.salary) : null,
        posted_at: j.publication_date ? new Date(j.publication_date).toISOString() : new Date().toISOString(),
        ats_score: computeQuickAtsScore(title, desc),
        status: "new",
      });
    }
  }

  // 2. Arbeitnow (Global / Europe / Remote)
  if (Array.isArray(arbeitnow?.data)) {
    for (const j of arbeitnow.data) {
      const title = String(j.title || "");
      const desc = stripHtml(String(j.description || ""));
      if (!ROLE_MATCH_RE.test(`${title} ${desc.slice(0, 250)}`)) continue;
      const loc = j.remote ? `Remote · ${j.location || "Global"}` : String(j.location || "Global");
      results.push({
        id: `arbeitnow_${j.slug}`,
        title,
        company: String(j.company_name || "Tech Org"),
        location: loc,
        region_tag: classifyRegion(title, desc, loc),
        source: "Arbeitnow",
        apply_url: String(j.url || ""),
        description: desc,
        salary: null,
        posted_at: j.created_at
          ? new Date(Number(j.created_at) * 1000).toISOString()
          : new Date().toISOString(),
        ats_score: computeQuickAtsScore(title, desc),
        status: "new",
      });
    }
  }

  // 3. RemoteOK (Worldwide Remote)
  if (Array.isArray(remoteOk)) {
    for (const j of remoteOk.slice(1, 55)) {
      if (!j?.position) continue;
      const title = String(j.position || "");
      const desc = stripHtml(String(j.description || ""));
      if (!ROLE_MATCH_RE.test(`${title} ${desc.slice(0, 250)}`)) continue;
      const loc = String(j.location || "Worldwide Remote");
      results.push({
        id: `remoteok_${j.id}`,
        title,
        company: String(j.company || "Remote Co"),
        location: loc,
        region_tag: classifyRegion(title, desc, loc),
        source: "RemoteOK",
        apply_url: String(j.apply_url || j.url || ""),
        description: desc,
        salary:
          j.salary_min && j.salary_max ? `$${j.salary_min}–$${j.salary_max}` : null,
        posted_at: j.date ? new Date(j.date).toISOString() : new Date().toISOString(),
        ats_score: computeQuickAtsScore(title, desc),
        status: "new",
      });
    }
  }

  // 4. Enterprise / GCC Greenhouse Boards
  ghResults.forEach((board, idx) => {
    const orgName = ghBoards[idx] ?? "Enterprise";
    if (!Array.isArray(board?.jobs)) return;
    for (const j of board.jobs) {
      const title = String(j.title || "");
      if (!ROLE_MATCH_RE.test(title)) continue;
      const loc = String(j.location?.name || "Global");
      const desc = stripHtml(String(j.content || ""));
      results.push({
        id: `gh_${orgName}_${j.id}`,
        title,
        company: orgName.charAt(0).toUpperCase() + orgName.slice(1),
        location: loc,
        region_tag: classifyRegion(title, desc, loc),
        source: "Greenhouse",
        apply_url: String(j.absolute_url || ""),
        description: desc,
        salary: null,
        posted_at: j.updated_at ? new Date(j.updated_at).toISOString() : new Date().toISOString(),
        ats_score: computeQuickAtsScore(title, desc),
        status: "new",
      });
    }
  });

  // Deduplicate and sort by ATS score descending
  const dedup = new Map<string, JobOpportunity>();
  for (const r of results) {
    if (r.apply_url && !dedup.has(r.id)) dedup.set(r.id, r);
  }
  return Array.from(dedup.values())
    .sort((a, b) => (b.ats_score ?? 0) - (a.ats_score ?? 0))
    .slice(0, 60);
}

export async function GET(req: Request) {
  if (!(await isBattleworldAuthorized(req))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const sb = getBattleworldAdminClient();
  const { searchParams } = new URL(req.url);
  const scanNow = searchParams.get("scan") === "1";

  let liveJobs: JobOpportunity[] = [];
  if (scanNow) {
    liveJobs = await getCachedOrFetch("bw_global_jobs", 900, scanLiveGlobalJobs, true);
    if (sb && liveJobs.length > 0) {
      // Best-effort upsert into Supabase (ignores if table not migrated yet)
      await sb.from("job_opportunities").upsert(liveJobs, { onConflict: "id", ignoreDuplicates: true });
    }
  }

  if (sb) {
    const { data, error } = await sb
      .from("job_opportunities")
      .select("*")
      .neq("status", "archived")
      .order("ats_score", { ascending: false })
      .order("posted_at", { ascending: false })
      .limit(80);

    if (!error && data && data.length > 0) {
      return NextResponse.json({ ok: true, jobs: data, source: scanNow ? "live+db" : "db" });
    }
  }

  // If DB has no rows yet, use 15-min cached global scan so UI loads instantaneously
  if (liveJobs.length === 0) {
    liveJobs = await getCachedOrFetch("bw_global_jobs", 900, scanLiveGlobalJobs, false);
  }
  return NextResponse.json({ ok: true, jobs: liveJobs, source: "live" });
}

export async function POST(req: Request) {
  if (!(await isBattleworldAuthorized(req))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const action = String(body?.action || "");

  if (action === "update_status") {
    const id = String(body.id || "").trim();
    const status = String(body.status || "saved") as JobOpportunity["status"];
    if (!id) {
      return NextResponse.json({ ok: false, error: "Job id is required" }, { status: 400 });
    }
    const sb = getBattleworldAdminClient();
    if (!sb) {
      return NextResponse.json({ ok: true, persisted: "local" });
    }
    // If the job came from a live scan and isn't in DB yet, upsert it cleanly
    if (body.job && typeof body.job === "object") {
      const j = body.job as Partial<JobOpportunity>;
      const { error } = await sb.from("job_opportunities").upsert(
        {
          id,
          title: String(j.title || "Role"),
          company: String(j.company || "Company"),
          location: String(j.location || "Remote"),
          region_tag: j.region_tag || "remote",
          source: String(j.source || "Radar"),
          apply_url: String(j.apply_url || ""),
          description: String(j.description || ""),
          salary: j.salary ?? null,
          posted_at: j.posted_at || new Date().toISOString(),
          ats_score: j.ats_score ?? null,
          status,
        },
        { onConflict: "id" }
      );
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true, persisted: "db" });
    }

    const { error } = await sb
      .from("job_opportunities")
      .update({ status })
      .eq("id", id);
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, persisted: "db" });
  }

  return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
}
