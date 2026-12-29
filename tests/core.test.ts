import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSiteUrl } from "../src/lib/site-url.ts";
import { checkRateLimit } from "../src/lib/rate-limit.ts";
import {
  withCircuitBreaker,
  getCircuitState,
  resetCircuit,
} from "../src/lib/circuit-breaker.ts";
import { getCachedOrFetch } from "../src/lib/cache.ts";
import { buildLatexCv, escapeLatex, DEFAULT_SUMMARY, detectCvChanges } from "../src/lib/latex-cv.ts";
import {
  projects,
  personalProjects,
  enterpriseProjects,
  impactMetrics,
  getProjectBySlug,
} from "../src/data/portfolio.ts";

describe("getSiteUrl() — Domain & Sitemap URL Normalization", () => {
  const prev = process.env.NEXT_PUBLIC_SITE_URL;

  it("handles clean https URL", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.imshubham.in";
    assert.equal(getSiteUrl(), "https://www.imshubham.in");
  });

  it("strips trailing slashes and quotes", () => {
    process.env.NEXT_PUBLIC_SITE_URL = ' "https://www.imshubham.in///" ';
    assert.equal(getSiteUrl(), "https://www.imshubham.in");
  });

  it("prepends https:// when protocol is missing", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "www.imshubham.in";
    assert.equal(getSiteUrl(), "https://www.imshubham.in");
  });

  it("handles comma-separated URLs and prefers www", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://imshubham.in, https://www.imshubham.in";
    assert.equal(getSiteUrl(), "https://www.imshubham.in");
  });

  it("falls back cleanly when empty", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "";
    assert.equal(getSiteUrl(), "https://www.imshubham.in");
    process.env.NEXT_PUBLIC_SITE_URL = prev;
  });
});

describe("checkRateLimit() — Sliding Window Guard", () => {
  it("allows up to limit and blocks limit + 1 per IP", async () => {
    const req = new Request("https://www.imshubham.in/api/ask", {
      headers: { "x-forwarded-for": "203.0.113.42" },
    });

    const r1 = await checkRateLimit(req, { keyPrefix: "unit_test", limit: 2, windowSeconds: 60 });
    const r2 = await checkRateLimit(req, { keyPrefix: "unit_test", limit: 2, windowSeconds: 60 });
    const r3 = await checkRateLimit(req, { keyPrefix: "unit_test", limit: 2, windowSeconds: 60 });

    assert.equal(r1.allowed, true);
    assert.equal(r1.remaining, 1);
    assert.equal(r2.allowed, true);
    assert.equal(r2.remaining, 0);
    assert.equal(r3.allowed, false);
    assert.ok(r3.retryAfterSeconds > 0);
  });

  it("isolates different client IPs", async () => {
    const reqOther = new Request("https://www.imshubham.in/api/ask", {
      headers: { "x-forwarded-for": "198.51.100.99" },
    });
    const res = await checkRateLimit(reqOther, { keyPrefix: "unit_test", limit: 2, windowSeconds: 60 });
    assert.equal(res.allowed, true);
    assert.equal(res.remaining, 1);
  });
});

describe("Portfolio Data Integrity & Content Guardrails", () => {
  it("has strictly unique slugs across all projects (prevents React duplicate key errors)", () => {
    const slugs = projects.map((p) => p.slug);
    assert.equal(new Set(slugs).size, slugs.length);
  });

  it("includes all flagship personal & open-source builds", () => {
    const personalSlugs = new Set(personalProjects.map((p) => p.slug));
    for (const expected of ["picszn", "octo", "byop", "open-corporate-skills"]) {
      assert.ok(personalSlugs.has(expected), `Missing personal project: ${expected}`);
    }
    assert.ok(enterpriseProjects.length >= 7);
  });

  it("contains valid live URLs and non-empty case study fields", () => {
    for (const p of projects) {
      assert.ok(p.name.length > 0);
      assert.ok(p.summary.length > 20, `${p.slug} summary too short`);
      assert.ok(p.highlights.length >= 3, `${p.slug} needs >= 3 highlights`);
      assert.ok(p.liveUrl.startsWith("https://"), `${p.slug} liveUrl must be https`);
    }
  });

  it("resolves getProjectBySlug accurately", () => {
    assert.equal(getProjectBySlug("byop")?.name, "BYOP");
    assert.equal(getProjectBySlug("open-corporate-skills")?.name, "Open Corporate Skills");
    assert.equal(getProjectBySlug("non-existent-slug"), undefined);
  });

  it("has no em-dashes in homepage impact metrics", () => {
    for (const m of impactMetrics) {
      assert.equal(m.label.includes("—"), false);
      assert.equal(m.detail.includes("—"), false);
    }
  });
});

describe("withCircuitBreaker() — Fault Isolation & Cooldown", () => {
  it("opens after threshold failures and short-circuits subsequent calls", async () => {
    const svc = "test_upstream_api";
    resetCircuit(svc);

    await assert.rejects(() =>
      withCircuitBreaker(svc, async () => {
        throw new Error("boom-1");
      }, { failureThreshold: 2, cooldownMs: 5000 })
    );
    assert.equal(getCircuitState(svc), "CLOSED");

    await assert.rejects(() =>
      withCircuitBreaker(svc, async () => {
        throw new Error("boom-2");
      }, { failureThreshold: 2, cooldownMs: 5000 })
    );
    assert.equal(getCircuitState(svc), "OPEN");

    let called = false;
    await assert.rejects(
      () =>
        withCircuitBreaker(svc, async () => {
          called = true;
          return "ok";
        }, { failureThreshold: 2, cooldownMs: 5000 }),
      /Circuit OPEN/
    );
    assert.equal(called, false, "Must short-circuit without calling upstream when OPEN");
    resetCircuit(svc);
  });
});

describe("getCachedOrFetch() — Dual-Layer TTL Cache", () => {
  it("returns cached value within TTL and refreshes on forceRefresh", async () => {
    let calls = 0;
    const fetcher = async () => {
      calls++;
      return { count: calls };
    };

    const a = await getCachedOrFetch("unit_cache_key", 60, fetcher);
    const b = await getCachedOrFetch("unit_cache_key", 60, fetcher);
    assert.equal(a.count, 1);
    assert.equal(b.count, 1);

    const c = await getCachedOrFetch("unit_cache_key", 60, fetcher, true);
    assert.equal(c.count, 2);
  });
});

describe("buildLatexCv() — Overleaf-Ready ATS LaTeX Generator", () => {
  it("escapes LaTeX special chars and emits complete compilable document", () => {
    assert.equal(escapeLatex("14% & $50 #1_dev"), "14\\% \\& \\$50 \\#1\\_dev");
    const tex = buildLatexCv(
      { title: "Senior SFCC & React Engineer", company: "Acme & Co" },
      {
        baseAtsScore: 62,
        atsScore: 93,
        matchedKeywords: ["SFCC", "React", "Next.js"],
        tailoredSummary: "Senior SFCC & React engineer with 14% revenue lift.",
        tailoredHighlights: ["Built Bundle Journey & CYO with 40% perf boost."],
      }
    );
    assert.ok(tex.includes("\\documentclass"));
    assert.ok(tex.includes("\\begin{document}"));
    assert.ok(tex.includes("\\end{document}"));
    assert.ok(tex.includes("Shubham Chaurasia"));
    assert.ok(tex.includes("14\\%"));
  });

  it("detects when tailored CV matches default vs when CV actually changed", () => {
    const unchanged = detectCvChanges(DEFAULT_SUMMARY, []);
    assert.equal(unchanged.cvChanged, false);

    const changed = detectCvChanges(
      "Tailored SFCC & React Engineer for Nike.",
      ["Built high-converting SFRA checkout flows."],
      "Senior AI Agent Engineer"
    );
    assert.equal(changed.cvChanged, true);
    assert.ok(changed.cvChangeReason.includes("Open Corporate Skills"));

    const aiTex = buildLatexCv(
      { title: "AI Agent Engineer", company: "Anthropic", description: "Build MCP and Claude agent skills" },
      {
        baseAtsScore: 70,
        atsScore: 95,
        matchedKeywords: ["Claude", "AI"],
        tailoredSummary: "Senior AI & Frontend Engineer.",
        tailoredHighlights: [],
      }
    );
    assert.ok(aiTex.includes("Open Corporate Skills"));
  });
});
