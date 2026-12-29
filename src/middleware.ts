import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  if (
    req.nextUrl.pathname.startsWith("/games") &&
    process.env.NEXT_PUBLIC_ENABLE_GAMES !== "true"
  ) {
    return NextResponse.rewrite(new URL("/_not-found", req.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/games/:path*"],
};
