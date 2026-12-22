const FALLBACK_SITE_URL = "https://www.imshubham.in";

/**
 * Safely normalizes NEXT_PUBLIC_SITE_URL even if multiple comma-separated URLs,
 * missing protocols, quotes, or trailing slashes are present.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL;
  const candidates = raw
    .split(",")
    .map((part) => part.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, ""))
    .filter(Boolean);

  // Prefer www canonical if multiple were entered
  const preferred =
    candidates.find((c) => c.includes("www.")) ?? candidates[0] ?? FALLBACK_SITE_URL;

  const withProtocol = /^https?:\/\//i.test(preferred)
    ? preferred
    : `https://${preferred}`;

  try {
    return new URL(withProtocol).origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}
