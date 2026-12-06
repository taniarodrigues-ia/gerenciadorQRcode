import {
  SLUG_CHECK_RATE_LIMIT_MAX,
  SLUG_CHECK_RATE_LIMIT_WINDOW_MS,
} from "@/lib/slug-check-config";
import type { NextRequest } from "next/server";

type Bucket = {
  count: number;
  windowEndsAt: number;
};

const buckets = new Map<string, Bucket>();

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") ?? "anonymous";
}

export function consumeSlugCheckRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();
  const bucket = buckets.get(clientKey);

  if (!bucket || bucket.windowEndsAt <= now) {
    buckets.set(clientKey, {
      count: 1,
      windowEndsAt: now + SLUG_CHECK_RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (bucket.count >= SLUG_CHECK_RATE_LIMIT_MAX) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((bucket.windowEndsAt - now) / 1000),
    );
    return { allowed: false, retryAfterSec };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
