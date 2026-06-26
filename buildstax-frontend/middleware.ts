import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const token = request.cookies.get("token")?.value;
    const role = request.cookies.get("role")?.value;
    const { pathname } = request.nextUrl;

    // Paths
    const loginPath = "/login";
    const adminPath = "/admin";
    const clientPath = "/dashboard";

    // Public paths (assets, api, etc.)
    if (
        pathname.startsWith("/_next") ||
        pathname.startsWith("/api") ||
        pathname.startsWith("/static") ||
        pathname === "/favicon.ico"
    ) {
        return NextResponse.next();
    }

    // 1. If user is NOT logged in
    if (!token) {
        // If trying to access protected routes, redirect to login
        if (pathname.startsWith(adminPath) || pathname.startsWith(clientPath)) {
            return NextResponse.redirect(new URL(loginPath, request.url));
        }
    }

    // 2. If user IS logged in
    if (token && role) {
        // If trying to access login page, redirect to their dashboard
        if (pathname === loginPath || pathname === "/") {
            if (role === "admin") {
                return NextResponse.redirect(new URL(adminPath, request.url));
            } else if (role === "client") {
                return NextResponse.redirect(new URL(clientPath, request.url));
            }
        }

        // Role-based protection: Admin trying to access Client Dashboard
        if (pathname.startsWith(clientPath) && role === "admin") {
            return NextResponse.redirect(new URL(adminPath, request.url));
        }

        // Role-based protection: Client trying to access Admin Dashboard
        if (pathname.startsWith(adminPath) && role !== "admin") {
            return NextResponse.redirect(new URL(clientPath, request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};
