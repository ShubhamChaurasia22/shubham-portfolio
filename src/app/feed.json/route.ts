import { NextResponse } from "next/server";
import { projects } from "@/data/portfolio";
import { siteConfig } from "@/config/site";

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: `${siteConfig.owner.fullName} — Case Studies & Engineering Log`,
    home_page_url: baseUrl,
    feed_url: `${baseUrl}/feed.json`,
    description: siteConfig.brand.tagline,
    authors: [
      {
        name: siteConfig.owner.fullName,
        url: siteConfig.contact.linkedinUrl,
      },
    ],
    items: projects.map((p) => ({
      id: `${baseUrl}/projects/${p.slug}`,
      url: `${baseUrl}/projects/${p.slug}`,
      title: `${p.name}: ${p.subtitle}`,
      summary: p.summary,
      content_text: `${p.summary}\n\nChallenge: ${p.challenge}\n\nSolution: ${p.solution}`,
      tags: [p.category, ...p.stack.slice(0, 6)],
    })),
  };

  return NextResponse.json(feed, {
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
