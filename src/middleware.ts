import { NextResponse, type NextRequest } from "next/server";
/**
 * First-line guard for /admin: require a Supabase Auth session cookie.
 * The authoritative check is server-side in every admin page/API
 * (getAdminProfile() verifies profiles.role is admin/staff).
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith("/admin") || pathname === "/admin/login") return NextResponse.next();
  const hasSession = req.cookies.getAll().some((c) => c.name.includes("-auth-token"));
  if (!hasSession) {
    const url = req.nextUrl.clone(); url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*"] };
