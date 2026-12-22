import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const host = (req.headers.get("host") || "").toLowerCase();
    if (
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]")
    ) {
      return NextResponse.json({ ok: true, skipped: "localhost" });
    }

    const body = await req.json();
    const visitorKey = String(body?.visitorKey ?? "").slice(0, 128).trim();
    const pathname = String(body?.path ?? "/").slice(0, 200);
    const referrer = body?.referrer ? String(body.referrer).slice(0, 300) : null;
    const deviceHint = body?.deviceHint ? String(body.deviceHint).slice(0, 80) : null;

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
    const country = req.headers.get("x-vercel-ip-country") ?? null;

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
