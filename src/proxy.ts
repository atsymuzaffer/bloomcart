import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // /admin/login herkese açıktır
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // /admin altındaki yönetim sayfaları
  if (pathname.startsWith("/admin")) {
    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
      const loginUrl = new URL("/admin/login", req.nextUrl.origin);
      if (session?.user) {
        loginUrl.searchParams.set("error", "unauthorized");
      }
      return NextResponse.redirect(loginUrl);
    }
  }

  if (pathname.startsWith("/hesabim") || pathname.startsWith("/favoriler")) {
    if (!session?.user) {
      const loginUrl = new URL("/giris", req.nextUrl.origin);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
});


export const config = {
  matcher: ["/admin/:path*", "/hesabim/:path*", "/favoriler/:path*"],
};
