import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";

// Convenience redirects only: every API route still checks the session itself.
export default async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const isPublicRoute =
        pathname === "/" ||
        pathname === "/map" ||
        pathname === "/api/cameras" ||
        pathname.startsWith("/api/auth");

    // API routes answer 401 themselves; a redirect would hand fetch() an HTML page.
    if (isPublicRoute || pathname.startsWith("/api/")) {
        return NextResponse.next();
    }

    const session = await auth.api.getSession({ headers: request.headers });
    const isLoginPage = pathname === "/login";

    if (!session && !isLoginPage) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (session && isLoginPage) {
        return NextResponse.redirect(new URL("/admin", request.url));
    }

    return NextResponse.next();
}

export const config = {
    // Skip Next internals and any file with an extension (public/ assets).
    matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
