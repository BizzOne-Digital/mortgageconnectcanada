import { NextResponse, type NextRequest } from "next/server";

// Fast redirect for signed-out visitors. Real authorization happens server-side in every
// protected layout and API handler (see lib/auth.ts).
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !req.cookies.has("mcc_admin")) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
