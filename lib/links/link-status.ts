export type LinkExpirationStatus = "none" | "active" | "expired";

export function getLinkExpirationStatus(
  expiresAt: string | null,
  now = Date.now(),
): LinkExpirationStatus {
  if (!expiresAt) return "none";
  return new Date(expiresAt).getTime() <= now ? "expired" : "active";
}

export function formatLinkDateTime(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}
