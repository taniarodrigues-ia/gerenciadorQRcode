import {
  SLUG_CHECK_SERVER_CACHE_MAX,
  SLUG_CHECK_SERVER_CACHE_MS,
} from "@/lib/slug-check-config";
import type { SlugAvailabilityResult } from "@/lib/slug-availability";

type Cached = {
  result: Exclude<SlugAvailabilityResult, { status: "invalid" }>;
  expiresAt: number;
};

const cache = new Map<string, Cached>();

function pruneExpired() {
  const now = Date.now();
  for (const [key, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(key);
  }
}

function pruneOverflow() {
  while (cache.size > SLUG_CHECK_SERVER_CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (!oldest) break;
    cache.delete(oldest);
  }
}

export function getCachedSlugCheck(
  slug: string,
): Exclude<SlugAvailabilityResult, { status: "invalid" }> | null {
  pruneExpired();
  const hit = cache.get(slug);
  if (!hit || hit.expiresAt <= Date.now()) {
    cache.delete(slug);
    return null;
  }
  return hit.result;
}

export function setCachedSlugCheck(
  slug: string,
  result: Exclude<SlugAvailabilityResult, { status: "invalid" }>,
) {
  cache.set(slug, {
    result,
    expiresAt: Date.now() + SLUG_CHECK_SERVER_CACHE_MS,
  });
  pruneOverflow();
}
