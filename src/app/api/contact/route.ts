import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const rl = await checkRateLimit(req, {
      keyPrefix: "contact",
      limit: 5,
      windowSeconds: 300,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: `Too many messages. Please wait ${rl.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const name = String(body?.name ?? "").trim().slice(0, 120);
    const email = String(body?.email ?? "").trim().slice(0, 180);
    const subject = String(body?.subject ?? "Portfolio Inquiry").trim().slice(0, 180);
    const message = String(body?.message ?? "").trim().slice(0, 4000);
    const visitorKey = body?.visitorKey ? String(body.visitorKey).slice(0, 128) : null;

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    // 1. Log to Supabase if configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    let savedToDb = false;

    if (supabaseUrl && supabaseKey) {
      const sb = createClient(supabaseUrl, supabaseKey);
      const { error } = await sb.from("contact_inquiries").insert({
        visitor_key: visitorKey,
        name,
        email,
        subject,
        message,
      });
      savedToDb = !error;
    }

    // 2. Send instant email via Resend Free Tier if RESEND_API_KEY is set
    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.ADMIN_EMAIL ?? "shubhamchaurasia@zohomail.in";
    const fromEmail = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";
    let emailed = false;

    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[Portfolio] ${subject} (${name})`,
          text: `New inquiry from your Paper Portfolio\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
        }),
      });
      emailed = res.ok;
    }

    return NextResponse.json({
      ok: true,
      savedToDb,
      emailed,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to process dispatch." }, { status: 500 });
  }
}
