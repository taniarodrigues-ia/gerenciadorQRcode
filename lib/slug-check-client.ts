import {
  SLUG_CHECK_CLIENT_CACHE_MS,
  SLUG_CHECK_DEBOUNCE_MS,
} from "@/lib/slug-check-config";

export type SlugCheckStatus = "checking" | "available" | "taken";

export type SlugCheckPayload = {
  data?: { available?: boolean; reason?: string };
  error?: { message?: string };
  meta?: { retryAfterSec?: number };
};

const clientCache = new Map<
  string,
  { status: Exclude<SlugCheckStatus, "checking">; at: number }
>();

export function getClientSlugCheckCache(
  slug: string,
): Exclude<SlugCheckStatus, "checking"> | null {
  const hit = clientCache.get(slug);
  if (!hit) return null;
  if (Date.now() - hit.at > SLUG_CHECK_CLIENT_CACHE_MS) {
    clientCache.delete(slug);
    return null;
  }
  return hit.status;
}

export function setClientSlugCheckCache(
  slug: string,
  status: Exclude<SlugCheckStatus, "checking">,
) {
  clientCache.set(slug, { status, at: Date.now() });
}

export { SLUG_CHECK_DEBOUNCE_MS };
