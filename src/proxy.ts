import { NextRequest, NextResponse } from "next/server";

// ─── Simple in-process sliding-window rate limiter ───────────────────────────
// Works per server instance. For multi-instance deployments, replace the Map
// with an Upstash Redis store using @upstash/ratelimit.
// ─────────────────────────────────────────────────────────────────────────────

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const store = new Map<string, RateLimitEntry>();

const LIMITS: Record<string, { max: number; windowMs: number }> = {
  "/api/upload":          { max: 10,  windowMs: 60_000 },   // 10 uploads / min
  "/api/orders":          { max: 15,  windowMs: 60_000 },   // 15 order creates / min
  "/api/auth":            { max: 20,  windowMs: 60_000 },   // 20 auth calls / min
  "/api/admin":           { max: 60,  windowMs: 60_000 },   // 60 admin calls / min
};

function getLimit(pathname: string) {
  for (const [prefix, config] of Object.entries(LIMITS)) {
    if (pathname.startsWith(prefix)) return config;
  }
  return null;
}

function checkRateLimit(ip: string, pathname: string): boolean {
  const limit = getLimit(pathname);
  if (!limit) return true; // No limit defined → allow

  const key = `${ip}:${pathname}`;
  const now = Date.now();

  // Lazy cleanup of store if it gets too large
  if (store.size > 1000) {
    store.forEach((entry, k) => {
      const path = k.split(":")[1];
      const entryLimit = getLimit(path);
      if (entryLimit && now - entry.windowStart > entryLimit.windowMs) {
        store.delete(k);
      }
    });
  }

  const entry = store.get(key);

  if (!entry || now - entry.windowStart > limit.windowMs) {
    store.set(key, { count: 1, windowStart: now });
    return true;
  }

  if (entry.count >= limit.max) return false;

  entry.count++;
  return true;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Static assets and internal next files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Rewrite all routes to 404
  const notFoundUrl = request.nextUrl.clone();
  notFoundUrl.pathname = "/_not-found";
  return NextResponse.rewrite(notFoundUrl, { status: 404 });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
