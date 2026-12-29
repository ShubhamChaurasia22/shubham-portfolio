import { NextResponse } from "next/server";
import { isBattleworldAuthorized } from "@/lib/battleworld-auth";
import { withCircuitBreaker } from "@/lib/circuit-breaker";

export async function POST(req: Request) {
  if (!(await isBattleworldAuthorized(req))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const tex = String(body?.tex || "").trim();
    const rawName = String(body?.filename || "Shubham_Chaurasia_CV")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .slice(0, 80);

    if (!tex || !tex.includes("\\documentclass")) {
      return NextResponse.json(
        { ok: false, error: "Valid LaTeX source is required." },
        { status: 400 }
      );
    }

    const pdfBuffer = await withCircuitBreaker(
      "latex_compile",
      async (signal) => {
        const form = new FormData();
        form.append("filecontents[]", tex);
        form.append("filename[]", "document.tex");
        form.append("engine", "pdflatex");
        form.append("return", "pdf");

        const res = await fetch("https://texlive.net/cgi-bin/latexcgi", {
          method: "POST",
          body: form,
          redirect: "follow",
          signal,
        });
        if (!res.ok) {
          throw new Error(`LaTeX compiler HTTP ${res.status}`);
        }
        const buf = await res.arrayBuffer();
        const header = new TextDecoder().decode(buf.slice(0, 5));
        if (!header.startsWith("%PDF-")) {
          throw new Error("Compiler did not return valid PDF");
        }
        return buf;
      },
      { failureThreshold: 2, cooldownMs: 60_000, timeoutMs: 25_000 }
    );

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${rawName}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? `${err.message}. You can still download the .tex file and compile in Overleaf.`
            : "LaTeX compilation failed.",
      },
      { status: 502 }
    );
  }
}
