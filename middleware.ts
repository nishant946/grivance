import { NextResponse, NextRequest } from "next/server";
import * as jose from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "campusconnect_super_secret_key_123!"
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Paths that do not require auth
  if (
    pathname === "/" ||
    pathname === "/register" ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const tokenCookie = request.cookies.get("token");
  const token = tokenCookie?.value;

  if (!token) {
    // Redirect to login if trying to access protected routes without token
    return NextResponse.redirect(new URL("/", request.url));
  }

  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    const role = payload.role as string;

    // Route guards
    if (pathname.startsWith("/student") && role !== "STUDENT") {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }

    if (pathname.startsWith("/department") && role !== "DEPT_HEAD" && role !== "DEPT_STAFF") {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }

    if (pathname.startsWith("/director") && role !== "DIRECTOR") {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }

    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.error("JWT verify error in middleware:", error);
    // Invalid token, clear it and redirect to login
    const response = NextResponse.redirect(new URL("/", request.url));
    response.cookies.delete("token");
    return response;
  }
}

function getHomeForRole(role: string): string {
  switch (role) {
    case "STUDENT":
      return "/student";
    case "DEPT_HEAD":
    case "DEPT_STAFF":
      return "/department";
    case "DIRECTOR":
      return "/director";
    case "ADMIN":
      return "/admin";
    default:
      return "/";
  }
}

export const config = {
  matcher: [
    "/student/:path*",
    "/department/:path*",
    "/director/:path*",
    "/admin/:path*",
  ],
};
