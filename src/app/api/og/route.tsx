import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title") || "SHUBHAM CHAURASIA";
  const subtitle =
    searchParams.get("subtitle") ||
    "Full-Stack SFCC Developer (5+ Years) & Founder of PicSzn";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#d3cbc2",
          color: "#1d1d1b",
          padding: "56px 64px",
          border: "14px solid #1d1d1b",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Top Masthead Strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "3px solid #1d1d1b",
            paddingBottom: "18px",
            fontSize: "20px",
            letterSpacing: "4px",
            textTransform: "uppercase",
          }}
        >
          <span>PAPER PORTFOLIO</span>
          <span>VOL. 05 / 2026</span>
        </div>

        {/* Center Title */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "88px",
              fontWeight: 800,
              lineHeight: 0.95,
              letterSpacing: "-2px",
              textTransform: "uppercase",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "30px",
              color: "#4a4742",
              fontStyle: "italic",
              maxWidth: "900px",
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#1d1d1b",
            color: "#d3cbc2",
            padding: "18px 28px",
            fontSize: "20px",
            letterSpacing: "3px",
            textTransform: "uppercase",
          }}
        >
          <span>5+ YRS EXP</span>
          <span>4K+ PICSZN USERS</span>
          <span>12+ ENTERPRISE SITES</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
      },
    }
  );
}
