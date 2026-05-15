import { NextRequest, NextResponse } from "next/server";

const publicRoutes = ["/login", "/forgot-password"];
const openRoutes = ["/request"];

function getOrigin(url?: string): string | null {
  if (!url) {
    return null;
  }

  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

const apiOrigin = getOrigin(process.env.NEXT_PUBLIC_API_URL);
const connectSrc = [
  "'self'",
  "https://*.pin.works",
  "https://*.sentry.io",
  "https://*.stream-io-api.com",
  "wss://*.stream-io-api.com",
  "https://challenges.cloudflare.com",
  "https://*.mappedin.com",
  "https://*.r2.cloudflarestorage.com",
  "https://api.iconify.design",
  ...(apiOrigin ? [apiOrigin] : []),
].join(" ");

const securityHeaders = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-DNS-Prefetch-Control": "on",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com",
    "worker-src 'self' blob:",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.s3.amazonaws.com https://*.amazonaws.com https://*.r2.cloudflarestorage.com https://*.cloudfront.net https://i.pravatar.cc https://*.pin.works https://*.mappedin.com https://api.iconify.design",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; "),
};

function applyHeaders(response: NextResponse): NextResponse {
  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }
  response.headers.set("X-Request-Id", crypto.randomUUID());
  return response;
}

export default function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isLandingPage = path === "/";
  const isPublicRoute = publicRoutes.some((route) => path.startsWith(route));
  const isOpenRoute = openRoutes.some((route) => path.startsWith(route));
  const isAuthenticated = req.cookies.has("pin-web-session");

  if (isOpenRoute) {
    return applyHeaders(NextResponse.next());
  }

  if (isLandingPage && isAuthenticated) {
    return applyHeaders(
      NextResponse.redirect(new URL("/overview", req.nextUrl)),
    );
  }

  if (isLandingPage) {
    return applyHeaders(NextResponse.next());
  }

  if (!isPublicRoute && !isAuthenticated) {
    return applyHeaders(NextResponse.redirect(new URL("/login", req.nextUrl)));
  }

  if (isPublicRoute && isAuthenticated) {
    return applyHeaders(
      NextResponse.redirect(new URL("/overview", req.nextUrl)),
    );
  }

  return applyHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|.*\\.png$|.*\\.ico$|.*\\.jpeg$|.*\\.svg$).*)",
  ],
};
