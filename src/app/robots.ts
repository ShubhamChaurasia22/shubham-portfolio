import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  const allowedPaths = [
    "/",
    "/projects",
    "/projects/",
    "/about",
    "/story",
    "/match",
    "/contact",
    "/feed.xml",
    "/feed.json",
    "/llms.txt",
    "/llms-full.txt",
    "/humans.txt",
    "/manifest.webmanifest",
  ];

  // Keep private/hidden routes OUT of robots.txt so their names are never exposed.
  // They are protected via meta robots + X-Robots-Tag: noindex, nofollow HTTP headers.
  const blockedPaths = ["/api/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: allowedPaths,
        disallow: blockedPaths,
      },
      {
        userAgent: ["Googlebot", "Bingbot", "DuckDuckBot", "Applebot"],
        allow: allowedPaths,
        disallow: blockedPaths,
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-Web",
          "PerplexityBot",
          "Google-Extended",
          "Applebot-Extended",
          "Amazonbot",
          "meta-externalagent",
        ],
        allow: allowedPaths,
        disallow: blockedPaths,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
