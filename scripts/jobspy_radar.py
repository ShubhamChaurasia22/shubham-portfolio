"""
Open-source JobSpy (MIT) worldwide daily job scraper for Battleworld Job Radar.
Searches Worldwide Remote, India/GCC hubs, UAE, Singapore, USA & Europe
across LinkedIn, Indeed, Glassdoor, and Google Jobs, then upserts into Supabase.
"""

import hashlib
import os
import re
from datetime import datetime, timezone
import requests
# pyrefly: ignore[missing-import]
from jobspy import scrape_jobs

SUPABASE_URL = os.environ["SUPABASE_URL"].strip().rstrip("/")
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"].strip()

SEARCHES = [
    {"term": "Salesforce Commerce Cloud Frontend", "location": "India", "region": "sfcc", "country": "India"},
    {"term": "SFCC SFRA PWA Kit Developer", "location": "Remote", "region": "sfcc", "country": "USA"},
    {"term": "Senior Frontend Developer React Next.js", "location": "Bengaluru, India", "region": "gcc", "country": "India"},
    {"term": "Senior Frontend Engineer TypeScript", "location": "Dubai, UAE", "region": "gcc", "country": "UAE"},
    {"term": "Frontend Engineer React Next.js", "location": "Remote", "region": "remote", "country": "USA"},
    {"term": "Next.js TypeScript Full Stack", "location": "Singapore", "region": "gcc", "country": "Singapore"},
]

KEYWORDS = [
    "sfcc", "salesforce commerce", "sfra", "pwa kit", "react", "next.js",
    "typescript", "javascript", "tailwind", "node.js", "postgresql",
    "supabase", "core web vitals", "seo", "ocapi", "scapi", "e-commerce",
]

def quick_ats_score(title: str, desc: str) -> int:
    text = f"{title} {desc}".lower()
    hits = sum(1 for kw in KEYWORDS if kw in text)
    bonus = 20 if re.search(r"sfcc|salesforce commerce|sfra|pwa kit", text) else 10
    return min(97, max(50, 42 + hits * 5 + bonus))

def main():
    rows = []
    for s in SEARCHES:
        try:
            sites = (
                ["indeed", "linkedin", "naukri", "glassdoor", "google"]
                if s["country"] == "India"
                else ["indeed", "linkedin", "glassdoor", "google"]
            )
            df = scrape_jobs(
                site_name=sites,
                search_term=s["term"],
                location=s["location"],
                results_wanted=10,
                hours_old=72,
                country_indeed=s["country"],
                linkedin_fetch_description=True,
            )
            if df is None or df.empty:
                continue
            for _, row in df.iterrows():
                apply_url = str(row.get("job_url") or row.get("job_url_direct") or "").strip()
                title = str(row.get("title") or "").strip()
                company = str(row.get("company") or "Enterprise").strip()
                if not apply_url or not title or title.lower() == "nan":
                    continue
                raw_desc = row.get("description")
                desc = "" if raw_desc is None or str(raw_desc).strip().lower() in ("nan", "none") else str(raw_desc).strip()[:3200]
                loc = str(row.get("location") or s["location"])
                if loc.strip().lower() in ("nan", "none", ""):
                    loc = s["location"]
                if not desc:
                    desc = f"{title} at {company} ({loc})."
                job_id = "jobspy_" + hashlib.sha1(apply_url.encode()).hexdigest()[:16]
                rows.append({
                    "id": job_id,
                    "title": title[:180],
                    "company": company[:140],
                    "location": loc[:120],
                    "region_tag": "sfcc" if re.search(r"sfcc|sfra|pwa kit|commerce", title, re.I) else s["region"],
                    "source": f"JobSpy ({row.get('site', 'web')})",
                    "apply_url": apply_url,
                    "description": desc,
                    "posted_at": datetime.now(timezone.utc).isoformat(),
                    "ats_score": quick_ats_score(title, desc),
                    "status": "new",
                })
        except Exception as exc:
            print(f"Skipped query {s['term']} ({s['location']}): {exc}")

    if not rows:
        print("No jobs collected in this run.")
        return

    # Deduplicate by id
    unique = list({r["id"]: r for r in rows}.values())
    res = requests.post(
        f"{SUPABASE_URL}/rest/v1/job_opportunities?on_conflict=id",
        headers={
            "apikey": SUPABASE_KEY,
            "Authorization": f"Bearer {SUPABASE_KEY}",
            "Content-Type": "application/json",
            "Prefer": "resolution=ignore-duplicates",
        },
        json=unique,
        timeout=20,
    )
    print(f"Upserted {len(unique)} JobSpy rows -> HTTP {res.status_code}")

if __name__ == "__main__":
    main()
