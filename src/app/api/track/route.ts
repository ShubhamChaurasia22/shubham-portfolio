import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit } from "@/lib/rate-limit";

function isLocalHostHeader(hostHeader: string): boolean {
  const host = hostHeader.split(":")[0]?.toLowerCase() ?? "";
  return (
    !host ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local") ||
    host.startsWith("192.168.") ||
    host.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  );
}

export async function POST(req: Request) {
  try {
    const hostHeader = req.headers.get("host") || "";
    if (process.env.NODE_ENV === "development" || isLocalHostHeader(hostHeader)) {
      return NextResponse.json({ ok: true, skipped: "local-dev" });
    }

    const rl = await checkRateLimit(req, {
      keyPrefix: "track",
      limit: 40,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json({ ok: true, skipped: "rate-limited" }, { status: 429 });
    }

    const ua = req.headers.get("user-agent") || "";
    if (/bot|crawler|spider|headless|lighthouse|curl|wget|python|node-fetch|vercel-screenshot/i.test(ua)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    const body = await req.json();
    const visitorKey = String(body?.visitorKey ?? "").slice(0, 128).trim();
    const pathname = String(body?.path ?? "/").slice(0, 200);
    if (pathname.startsWith("/battleworld") || pathname.startsWith("/secret-war")) {
      return NextResponse.json({ ok: true, skipped: "admin-route" });
    }
    const referrer = body?.referrer ? String(body.referrer).slice(0, 300) : null;
    const deviceHint = body?.deviceHint ? String(body.deviceHint).slice(0, 80) : null;
    const tz = body?.tz ? String(body.tz).slice(0, 80) : "";

    if (!visitorKey) {
      return NextResponse.json({ ok: false, error: "Missing visitorKey" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Graceful free-tier fallback when env vars are not yet connected
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ ok: true, mode: "local-preview" });
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const headerCountry =
      req.headers.get("x-vercel-ip-country") ??
      req.headers.get("cf-ipcountry") ??
      req.headers.get("x-country-code") ??
      null;
    const country =
      headerCountry && headerCountry !== "XX"
        ? headerCountry
        : tz === "Asia/Kolkata" || tz === "Asia/Calcutta"
        ? "IN"
        : null;

    const { data: existing } = await supabase
      .from("visitors")
      .select("id, visit_count")
      .eq("visitor_key", visitorKey)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("visitors")
        .update({
          visit_count: (existing.visit_count ?? 1) + 1,
          last_seen: new Date().toISOString(),
          last_path: pathname,
          referrer: referrer ?? undefined,
          device_hint: deviceHint ?? undefined,
          country: country ?? undefined,
        })
        .eq("id", existing.id);
    } else {
      await supabase.from("visitors").insert({
        visitor_key: visitorKey,
        visit_count: 1,
        last_path: pathname,
        referrer,
        device_hint: deviceHint,
        country,
      });
    }

    return NextResponse.json({ ok: true, mode: "supabase" });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
