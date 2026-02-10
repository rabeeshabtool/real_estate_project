import NextAuth from "next-auth"
import { authConfig } from "./auth.config"
import { NextResponse } from "next/server"

const { auth } = NextAuth(authConfig)

export default auth((req) => {
    const { nextUrl } = req
    const isLoggedIn = !!req.auth
    const userRole = (req.auth?.user as any)?.role

    const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth")
    const isPublicRoute = nextUrl.pathname === "/login" // Add other public routes
    const isAuthRoute = nextUrl.pathname.startsWith("/login")

    if (isApiAuthRoute) {
        return null
    }

    if (isAuthRoute) {
        if (isLoggedIn) {
            // Redirect based on role
            if (userRole === "SUPER_ADMIN") {
                return NextResponse.redirect(new URL("/admin", nextUrl))
            } else {
                // BUILDER_ADMIN, STAFF, and others go to dashboard
                // Future: We can implement finer grain redirects here if needed (e.g. /dashboard/accounts)
                return NextResponse.redirect(new URL("/dashboard", nextUrl))
            }
        }
        return null
    }

    if (!isLoggedIn && !isPublicRoute) {
        return NextResponse.redirect(new URL("/login", nextUrl))
    }

    return null
})

export const config = {
    matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
}
