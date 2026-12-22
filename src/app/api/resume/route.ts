import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key) {
    try {
      const sb = createClient(url, key);
      const { data } = await sb
        .from("site_settings")
        .select("value")
        .eq("key", "resume")
        .maybeSingle();

      const resumeUrl = (data?.value as { url?: string } | null)?.url;
      if (resumeUrl && /^https?:\/\//i.test(resumeUrl)) {
        // Fetch and stream with Content-Disposition attachment so it downloads cleanly
        const pdfRes = await fetch(resumeUrl);
        if (pdfRes.ok) {
          const arrayBuffer = await pdfRes.arrayBuffer();
          return new NextResponse(arrayBuffer, {
            status: 200,
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": 'attachment; filename="Shubham-Chaurasia-Resume.pdf"',
              "Cache-Control": "no-store, max-age=0",
            },
          });
        }
        return NextResponse.redirect(resumeUrl, 302);
      }
    } catch {
      // Fallback below
    }
  }

  return NextResponse.redirect(new URL("/resume/shubham-chaurasia-resume.pdf", req.url), 302);
}
