import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";

const authMiddleware = auth.middleware({
  loginUrl: "/auth/sign-in",
  publicRoutes: ["/", "/account/uni", "/account/suggest", "/dev/break-ui"],
});

export function proxy(request: NextRequest) {
  return authMiddleware(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - _next/mcp (Next.js dev MCP endpoint)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - common static image extensions
     */
    "/((?!_next/static|_next/image|_next/mcp|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
