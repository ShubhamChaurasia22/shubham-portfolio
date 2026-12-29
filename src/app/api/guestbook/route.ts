import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit } from "@/lib/rate-limit";

const SAFE_SVG_PATH_RE = /^[ML\d.,\s-]+$/;

function getSupabase(write = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = write
    ? process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function GET() {
  try {
    const sb = getSupabase(false);
    if (!sb) {
      return NextResponse.json({ ok: true, stamps: [] });
    }
    const { data, error } = await sb
      .from("guestbook_stamps")
      .select("id, author_name, role_or_city, note, svg_path, created_at")
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .limit(18);

    if (error) {
      // Table may not be migrated yet — return empty array cleanly
      return NextResponse.json({ ok: true, stamps: [], unconfigured: true });
    }
    return NextResponse.json(
      { ok: true, stamps: data ?? [] },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json({ ok: true, stamps: [] });
  }
}

export async function POST(req: Request) {
  try {
    const rl = await checkRateLimit(req, {
      keyPrefix: "guestbook",
      limit: 5,
      windowSeconds: 300,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: `Slow down — try again in ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const authorName = String(body?.authorName ?? "").trim().slice(0, 60);
    const roleOrCity = String(body?.roleOrCity ?? "").trim().slice(0, 60);
    const note = String(body?.note ?? "").trim().slice(0, 180);
    const svgPath = String(body?.svgPath ?? "").trim().slice(0, 8000);
    const visitorKey = body?.visitorKey ? String(body.visitorKey).slice(0, 128) : null;

    if (!authorName || !note || !svgPath) {
      return NextResponse.json(
        { ok: false, error: "Name, note, and ink stamp are required." },
        { status: 400 }
      );
    }

    if (!SAFE_SVG_PATH_RE.test(svgPath)) {
      return NextResponse.json({ ok: false, error: "Invalid stamp geometry." }, { status: 400 });
    }

    const sb = getSupabase(true);
    if (!sb) {
      return NextResponse.json(
        { ok: false, error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const { data, error } = await sb
      .from("guestbook_stamps")
      .insert({
        visitor_key: visitorKey,
        author_name: authorName,
        role_or_city: roleOrCity || null,
        note,
        svg_path: svgPath,
      })
      .select("id, author_name, role_or_city, note, svg_path, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          error: "Guestbook table not initialized yet. Run supabase/schema.sql in Supabase SQL Editor.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, stamp: data });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to save ink stamp." }, { status: 500 });
  }
}
