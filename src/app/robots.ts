import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const allowedPaths = [
    "/",
    "/projects",
    "/projects/",
    "/about",
    "/contact",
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
