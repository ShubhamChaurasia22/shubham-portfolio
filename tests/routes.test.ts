import { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.TEST_BASE_URL;

describe("Live Production Route & API Security Scenarios", { skip: !BASE }, () => {
  it("serves homepage with Skip-to-Content, BYOP, and Open Corporate Skills", async () => {
    const res = await fetch(`${BASE}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes("Skip to main content"));
    assert.ok(html.includes("BYOP"));
    assert.ok(html.includes("Open Corporate Skills"));
  });

  it("serves all public pages and hides /games with 404", async () => {
    const routes = [
      "/projects",
      "/projects/byop",
      "/projects/open-corporate-skills",
      "/projects/picszn",
      "/projects/octo",
      "/projects/popsockets",
      "/story",
      "/match",
      "/about",
      "/contact",
    ];
    for (const r of routes) {
      const res = await fetch(`${BASE}${r}`);
      assert.equal(res.status, 200, `Expected 200 for ${r}, got ${res.status}`);
    }

    const gamesRes = await fetch(`${BASE}/games`);
    assert.equal(gamesRes.status, 404, "/games must return 404 when disabled");
  });

  it("generates clean sitemap.xml without comma URLs", async () => {
    const res = await fetch(`${BASE}/sitemap.xml`);
    assert.equal(res.status, 200);
    const xml = await res.text();
    assert.ok(xml.includes("<urlset"));
    assert.equal(xml.includes(","), false, "sitemap.xml must never contain comma-joined URLs");
    assert.ok(xml.includes("/projects/byop"));
    assert.ok(xml.includes("/projects/open-corporate-skills"));
  });

  it("keeps private routes out of robots.txt and serves llms.txt + feeds", async () => {
    const robotsRes = await fetch(`${BASE}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    const robots = await robotsRes.text();
    assert.equal(robots.includes("secret-war"), false);
    assert.equal(robots.includes("battleworld"), false);
    assert.equal(robots.includes("games"), false);

    const llmsRes = await fetch(`${BASE}/llms.txt`);
    assert.equal(llmsRes.status, 200);
    const llms = await llmsRes.text();
    assert.ok(llms.includes("# Shubham Chaurasia"));
    assert.ok(llms.includes("](https://www.imshubham.in/"));

    const feedXml = await fetch(`${BASE}/feed.xml`);
    assert.equal(feedXml.status, 200);
    const feedJson = await fetch(`${BASE}/feed.json`);
    assert.equal(feedJson.status, 200);
  });

  it("skips localhost and bot traffic on /api/track", async () => {
    const localRes = await fetch(`${BASE}/api/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorKey: "test_123", path: "/" }),
    });
    assert.equal(localRes.status, 200);
    const localJson = await localRes.json();
    assert.equal(localJson.skipped, "local-dev");
  });

  it("blocks unauthenticated access to Battleworld Job Radar & Tailor APIs", async () => {
    const jobsRes = await fetch(`${BASE}/api/battleworld/jobs`);
    assert.equal(jobsRes.status, 401);

    const tailorRes = await fetch(`${BASE}/api/battleworld/tailor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Frontend", company: "Test", description: "React" }),
    });
    assert.equal(tailorRes.status, 401);
  });

  it("validates bad payloads on /api/ask and /api/job-match", async () => {
    const askRes = await fetch(`${BASE}/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "" }),
    });
    assert.equal(askRes.status, 400);

    const matchRes = await fetch(`${BASE}/api/job-match`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobDescription: "short" }),
    });
    assert.equal(matchRes.status, 400);
  });
});
