import { betterFetch } from "@better-fetch/fetch";
import type { auth } from "@/lib/auth";
import { NextResponse, type NextRequest } from "next/server";

type Session = typeof auth.$Infer.Session;

export default async function proxy(request: NextRequest) {
    const isApiAuthRoute = request.nextUrl.pathname.startsWith("/api/auth");

    if (isApiAuthRoute) {
        return NextResponse.next();
    }

    const { data: session } = await betterFetch<Session>(
        "/api/auth/get-session",
        {
            baseURL: request.nextUrl.origin,
            headers: {
                cookie: request.headers.get("cookie") || "",
            },
        },
    );

    const isLoginPage = request.nextUrl.pathname.startsWith("/login");
    const isPublicRoute = request.nextUrl.pathname === "/" || request.nextUrl.pathname.startsWith("/api/cameras") || request.nextUrl.pathname.startsWith("/map");

    if (!session && !isLoginPage && !isPublicRoute) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (session && isLoginPage) {
        return NextResponse.redirect(new URL("/admin", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
