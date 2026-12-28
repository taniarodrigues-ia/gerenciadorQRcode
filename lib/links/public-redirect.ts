import { getLinkExpirationStatus } from "@/lib/links/link-status";
import { getAppBaseUrl } from "@/lib/utils";

export type PublicLinkRedirectRow = {
  destination_url: string;
  expires_at: string | null;
  is_active: boolean;
  inactive_destination_url: string | null;
  expired_destination_url: string | null;
};

export type PublicRedirectTarget =
  | { kind: "destination"; url: string }
  | { kind: "inactive"; url: string }
  | { kind: "expired"; url: string };

export function inactiveFallbackPageUrl(baseUrl = getAppBaseUrl()): string {
  return `${baseUrl}/link-inativo`;
}

export function expiredFallbackPageUrl(baseUrl = getAppBaseUrl()): string {
  return `${baseUrl}/link-expirado`;
}

/**
 * Ordem: inativo → expirado → destino principal.
 */
export function resolvePublicRedirectTarget(
  link: PublicLinkRedirectRow,
  options?: { now?: number; baseUrl?: string },
): PublicRedirectTarget {
  const baseUrl = options?.baseUrl ?? getAppBaseUrl();
  const now = options?.now ?? Date.now();

  if (!link.is_active) {
    const inactiveUrl =
      link.inactive_destination_url?.trim() || inactiveFallbackPageUrl(baseUrl);
    return { kind: "inactive", url: inactiveUrl };
  }

  if (getLinkExpirationStatus(link.expires_at, now) === "expired") {
    const expiredUrl =
      link.expired_destination_url?.trim() || expiredFallbackPageUrl(baseUrl);
    return { kind: "expired", url: expiredUrl };
  }

  return { kind: "destination", url: link.destination_url };
}
