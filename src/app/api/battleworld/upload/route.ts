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
  const host = req.headers.get("host") || "";
  if (
    process.env.NODE_ENV === "development" &&
    (host.startsWith("localhost") || host.startsWith("127.0.0.1"))
  ) {
    return true;
  }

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
    return NextResponse.json({ ok: false, error: "Server configuration error." }, { status: 500 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "");

    if (!(file instanceof File) || !["resumes", "portfolio-media"].includes(bucket)) {
      return NextResponse.json({ ok: false, error: "Invalid file or bucket." }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: "File exceeds 10 MB limit." }, { status: 400 });
    }

    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
    const filename = `${Date.now()}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error } = await sb.storage.from(bucket).upload(filename, buffer, {
      contentType: file.type || "application/octet-stream",
      upsert: true,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }

    const { data } = sb.storage.from(bucket).getPublicUrl(filename);
    return NextResponse.json({ ok: true, url: data.publicUrl, filename });
  } catch {
    return NextResponse.json({ ok: false, error: "Upload failed." }, { status: 500 });
  }
}
