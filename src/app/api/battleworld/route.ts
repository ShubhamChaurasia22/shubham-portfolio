import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const OWNER_EMAIL = "shubhamchaurasia@zohomail.in";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

async function isAuthorized(req: Request): Promise<boolean> {
  // Safe localhost-only dev preview allowance (strictly stripped in production)
  const host = req.headers.get("host") || "";
  if (
    process.env.NODE_ENV === "development" &&
    (host.startsWith("localhost") || host.startsWith("127.0.0.1"))
  ) {
    return true;
  }

  // Production: require valid Supabase Auth JWT belonging strictly to OWNER_EMAIL
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return false;

  const sb = getAdminClient();
  if (!sb) return false;
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data?.user?.email) return false;
  return data.user.email.toLowerCase() === OWNER_EMAIL;
}

export async function POST(req: Request) {
  if (!(await isAuthorized(req))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const sb = getAdminClient();
  if (!sb) {
    return NextResponse.json(
      { ok: false, error: "Server configuration error." },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const action = String(body?.action || "");

    if (action === "load_all") {
      const [vRes, pRes, wRes, postRes, iRes, cRes, sRes, mRes] = await Promise.all([
        sb.from("visitors").select("*").order("last_seen", { ascending: false }).limit(50),
        sb.from("projects").select("*").order("sort_order", { ascending: true }),
        sb.from("widgets").select("*").order("sort_order", { ascending: true }),
        sb.from("ideas_posts").select("*").order("created_at", { ascending: false }),
        sb.from("contact_inquiries").select("*").order("created_at", { ascending: false }).limit(50),
        sb.from("collab_requests").select("*").order("created_at", { ascending: false }).limit(50),
        sb.from("site_settings").select("*"),
        sb.storage.from("portfolio-media").list("", { limit: 100 }),
      ]);

      const mediaFiles = (mRes.data || [])
        .filter((f) => f.name && !f.name.startsWith("."))
        .map((f) => ({
          name: f.name,
          url: sb.storage.from("portfolio-media").getPublicUrl(f.name).data.publicUrl,
        }));

      return NextResponse.json({
        ok: true,
        visitors: vRes.data || [],
        projects: pRes.data || [],
        widgets: wRes.data || [],
        posts: postRes.data || [],
        inquiries: iRes.data || [],
        collabs: cRes.data || [],
        settings: sRes.data || [],
        mediaFiles,
      });
    }

    if (action === "seed_projects") {
      const { error } = await sb.from("projects").upsert(body.rows || [], { onConflict: "slug" });
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "save_project") {
      const { error } = await sb.from("projects").upsert(body.row, { onConflict: "slug" });
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "delete_project") {
      const { error } = await sb.from("projects").delete().eq("slug", body.slug);
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "add_widget") {
      const { error } = await sb.from("widgets").insert(body.row);
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "toggle_widget") {
      const { error } = await sb
        .from("widgets")
        .update({ visible: Boolean(body.visible) })
        .eq("id", body.id);
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "delete_widget") {
      const { error } = await sb.from("widgets").delete().eq("id", body.id);
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "save_settings") {
      const { error } = await sb.from("site_settings").upsert(body.rows || []);
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "publish_post") {
      const { error } = await sb.from("ideas_posts").insert(body.row);
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "clear_visitors") {
      const { error } = await sb.from("visitors").delete().neq("visitor_key", "");
      if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
